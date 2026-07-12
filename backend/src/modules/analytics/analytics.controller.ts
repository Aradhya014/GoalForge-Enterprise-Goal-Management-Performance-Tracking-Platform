// src/modules/analytics/analytics.controller.ts
import { Request, Response } from 'express';
import * as service from './analytics.service';

export const getOverview = async (req: Request, res: Response) => {
  const data = await service.getOrganizationOverview(req.query.cycleId as string);
  res.json({ success: true, data });
};

export const getAchievementReport = async (req: Request, res: Response) => {
  const data = await service.getAchievementReport(req.query.cycleId as string);
  res.json({ success: true, data });
};

export const getHeatmap = async (req: Request, res: Response) => {
  const data = await service.getDepartmentHeatmap(req.query.cycleId as string);
  res.json({ success: true, data });
};

export const getAuditLogs = async (req: Request, res: Response) => {
  const data = await service.getAuditLogs({
    entityId: req.query.entityId as string,
    entityType: req.query.entityType as string,
    from: req.query.from as string,
    to: req.query.to as string,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
  });
  res.json({ success: true, data });
};

export const getManagerEffectiveness = async (req: Request, res: Response) => {
  const data = await service.getManagerEffectiveness(req.query.cycleId as string);
  res.json({ success: true, data });
};