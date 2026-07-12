// src/modules/auth/auth.service.ts
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { AppError } from '../../middleware/errorHandler';
import type { JwtPayload } from '../../middleware/auth';

const ACCESS_EXPIRES = process.env.JWT_EXPIRES_IN || '15m';
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email, isActive: true },
    select: { id: true, email: true, name: true, role: true, department: true, managerId: true, passwordHash: true },
  });

  if (!user) throw new AppError('Invalid email or password', 401);

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError('Invalid email or password', 401);

  const payload: JwtPayload = { userId: user.id, role: user.role, email: user.email };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: ACCESS_EXPIRES });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, { expiresIn: REFRESH_EXPIRES });

  // Store refresh token in Redis (7d TTL)
  await redis.setex(`rt:${user.id}:${refreshToken.slice(-20)}`, 7 * 24 * 3600, refreshToken);

  const { passwordHash: _, ...safeUser } = user;
  return { accessToken, refreshToken, user: safeUser };
}

export async function refreshAccessToken(token: string) {
  let payload: JwtPayload;
  try {
    payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as JwtPayload;
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  // Validate token still exists in Redis
  const key = `rt:${payload.userId}:${token.slice(-20)}`;
  const stored = await redis.get(key);
  if (!stored) throw new AppError('Refresh token revoked', 401);

  const newAccessToken = jwt.sign(
    { userId: payload.userId, role: payload.role, email: payload.email },
    process.env.JWT_SECRET!,
    { expiresIn: ACCESS_EXPIRES },
  );

  return { accessToken: newAccessToken };
}

export async function logoutUser(userId: string, refreshToken?: string) {
  if (refreshToken) {
    const key = `rt:${userId}:${refreshToken.slice(-20)}`;
    await redis.del(key);
  }
  // Optionally revoke all sessions: await redis.keys(`rt:${userId}:*`) then del
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, email: true, name: true, role: true, department: true, managerId: true,
      manager: { select: { id: true, name: true, email: true } },
      _count: { select: { directReports: true } },
    },
  });
  if (!user) throw new AppError('User not found', 404);
  return user;
}