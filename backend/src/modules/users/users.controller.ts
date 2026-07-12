// src/modules/users/users.controller.ts
import { Request, Response } from 'express';
import * as service from './users.service';
import { Role } from '@prisma/client';

export const getAllUsers = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await service.getAllUsers() });
};

export const getTeamMembers = async (req: Request, res: Response) => {
  res.json({ success: true, data: await service.getTeamMembers(req.user!.userId) });
};

export const getUser = async (req: Request, res: Response) => {
  res.json({ success: true, data: await service.getUser(req.params.id) });
};

export const createUser = async (req: Request, res: Response) => {
  const { email, name, role, department, managerId, password } = req.body;

  if (!email || !name || !role || !password) {
    return res.status(400).json({ success: false, message: 'email, name, role and password are required' });
  }

  const user = await service.createUser({
    email,
    name,
    role: role as Role,
    department: department || undefined,
    managerId: managerId && managerId.trim() !== '' ? managerId : undefined,
    password,
  });

  res.status(201).json({ success: true, data: user });
};

export const updateUser = async (req: Request, res: Response) => {
  const updated = await service.updateUser(req.params.id, req.body);
  res.json({ success: true, data: updated });
};

export const deactivateUser = async (req: Request, res: Response) => {
  await service.deactivateUser(req.params.id);
  res.json({ success: true, message: 'User deactivated successfully' });
};