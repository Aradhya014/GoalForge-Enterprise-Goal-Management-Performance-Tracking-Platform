// src/modules/goals/goals.controller.ts
import { Request, Response } from 'express';
import * as service from './goals.service';
import { GoalStatus } from '@prisma/client';

export const createGoal = async (req: Request, res: Response) => {
  const goal = await service.createGoal(req.body, req.user!);
  res.status(201).json({ success: true, data: goal });
};

export const getMyGoals = async (req: Request, res: Response) => {
  const goals = await service.getMyGoals(req.user!.userId, req.query.cycleId as string);
  res.json({ success: true, data: goals });
};

export const updateGoal = async (req: Request, res: Response) => {
  const goal = await service.updateGoal(req.params.id, req.body, req.user!);
  res.json({ success: true, data: goal });
};

export const deleteGoal = async (req: Request, res: Response) => {
  const result = await service.deleteGoal(req.params.id, req.user!.userId);
  res.json({ success: true, data: result });
};

export const submitGoals = async (req: Request, res: Response) => {
  const result = await service.submitGoals(req.user!.userId, req.body.cycleId);
  res.json({ success: true, data: result });
};

export const approveGoals = async (req: Request, res: Response) => {
  const result = await service.approveGoals(
    req.params.employeeId,
    req.body.cycleId,
    req.user!.userId,
    req.body.action,
    req.body.comment,
  );
  res.json({ success: true, data: result });
};

export const getTeamGoals = async (req: Request, res: Response) => {
  const goals = await service.getTeamGoals(req.user!.userId, req.query.cycleId as string);
  res.json({ success: true, data: goals });
};

export const getAllGoals = async (req: Request, res: Response) => {
  const goals = await service.getAllGoals({
    cycleId: req.query.cycleId as string,
    department: req.query.department as string,
    status: req.query.status as GoalStatus,
  });
  res.json({ success: true, data: goals });
};

export const getActiveCycle = async (_req: Request, res: Response) => {
  const cycle = await service.getActiveCycle();
  res.json({ success: true, data: cycle });
};