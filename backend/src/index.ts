// src/index.ts
import { createServer } from 'http';
import app from './app';
import { initSocketServer } from './modules/notifications/socket.service';
import { logger } from './utils/logger';
import { prisma } from './config/database';
import { redis } from './config/redis';

const PORT = process.env.PORT || 4000;

const httpServer = createServer(app);
initSocketServer(httpServer);

httpServer.listen(PORT, async () => {
  logger.info(`🚀 AtomQuest API running on port ${PORT}`);
  logger.info(`📄 Environment: ${process.env.NODE_ENV}`);

  // Verify DB connection
  try {
    await prisma.$connect();
    logger.info('✅ PostgreSQL connected');
    await redis.connect();
  } catch (err) {
    logger.error('❌ PostgreSQL connection failed', err);
    process.exit(1);
  }
});

// Graceful shutdown
const shutdown = async (signal: string) => {
  logger.info(`${signal} received. Graceful shutdown...`);
  httpServer.close(async () => {
    await prisma.$disconnect();
    logger.info('Server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export { httpServer };