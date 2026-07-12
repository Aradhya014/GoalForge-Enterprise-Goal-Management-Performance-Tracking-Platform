// src/utils/audit.ts
import { AuditAction } from '@prisma/client';
import { prisma } from '../config/database';
import { logger } from './logger';

interface AuditParams {
  entityType: string;
  entityId: string;
  action: AuditAction;
  changedBy: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

export async function createAuditLog(params: AuditParams): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        entityType: params.entityType,
        entityId: params.entityId,
        action: params.action,
        changedBy: params.changedBy,
        before: params.before ?? undefined,
        after: params.after ?? undefined,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      },
    });
  } catch (err) {
    // Audit failures should never crash the main flow
    logger.error('Failed to create audit log', { err, params });
  }
}