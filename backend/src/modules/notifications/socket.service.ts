// src/modules/notifications/socket.service.ts
import { Server as HttpServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logger } from '../../utils/logger';
import type { JwtPayload } from '../../middleware/auth';

let io: SocketServer;

export function initSocketServer(httpServer: HttpServer) {
  io = new SocketServer(httpServer, {
    cors: { origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Unauthorized'));
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
      (socket as never as { user: JwtPayload }).user = payload;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const user = (socket as never as { user: JwtPayload }).user;
    socket.join(`user:${user.userId}`);
    logger.info(`🔌 Socket connected: ${user.email}`);

    socket.on('disconnect', () => {
      logger.info(`🔌 Socket disconnected: ${user.email}`);
    });
  });

  logger.info('✅ Socket.io initialized');
}

export function emitNotification(userId: string, notification: {
  type: string;
  title: string;
  body: string;
  link?: string;
}) {
  if (io) {
    io.to(`user:${userId}`).emit('notification', notification);
  }
}

export { io };