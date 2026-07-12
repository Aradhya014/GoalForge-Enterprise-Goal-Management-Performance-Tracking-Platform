// src/modules/checkins/checkins.controller.ts
import { Request, Response } from 'express';
import * as service from './checkins.service';

export const upsertAchievement = async (req: Request, res: Response) => {
  const result = await service.upsertAchievement(req.params.goalId, req.body, req.user!);
  res.json({ success: true, data: result });
};

export const addComment = async (req: Request, res: Response) => {
  const result = await service.addManagerComment(
    req.params.achievementId,
    req.body.comment,
    req.user!.userId,
  );
  res.json({ success: true, data: result });
};

export const getSummary = async (req: Request, res: Response) => {
  const result = await service.getEmployeeCheckinSummary(
    req.params.employeeId,
    req.query.cycleId as string,
  );
  res.json({ success: true, data: result });
};

export const getCompletionRates = async (req: Request, res: Response) => {
  const result = await service.getCheckinCompletionRates(req.query.cycleId as string);
  res.json({ success: true, data: result });
};