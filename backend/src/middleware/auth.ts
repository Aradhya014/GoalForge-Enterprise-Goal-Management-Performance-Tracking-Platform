// src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { AppError } from './errorHandler';

export interface JwtPayload {
  userId: string;
  role: Role;
  email: string;
}

// Augment Express Request
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticate = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError('Missing or invalid authorization header', 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    req.user = payload;
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new AppError('Access token expired', 401);
    }
    throw new AppError('Invalid access token', 401);
  }
};

// ─── RBAC ─────────────────────────────────────────────────────────────────────

export const authorize = (...roles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new AppError('Unauthenticated', 401);
    if (!roles.includes(req.user.role)) {
      throw new AppError(`Access denied. Required: ${roles.join(' | ')}`, 403);
    }
    next();
  };
};

// Shorthand helpers
export const requireEmployee = authorize(Role.EMPLOYEE, Role.MANAGER, Role.ADMIN);
export const requireManager = authorize(Role.MANAGER, Role.ADMIN);
export const requireAdmin = authorize(Role.ADMIN);