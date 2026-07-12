// src/modules/auth/auth.controller.ts
import { Request, Response } from 'express';
import * as authService from './auth.service';

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const result = await authService.loginUser(email, password);
  res.json({ success: true, data: result });
};

export const refresh = async (req: Request, res: Response) => {
  const token = req.body.refreshToken as string;
  if (!token) return res.status(400).json({ success: false, message: 'refreshToken required' });
  const result = await authService.refreshAccessToken(token);
  res.json({ success: true, data: result });
};

export const logout = async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  await authService.logoutUser(req.user!.userId, refreshToken);
  res.json({ success: true, message: 'Logged out successfully' });
};

export const me = async (req: Request, res: Response) => {
  const user = await authService.getCurrentUser(req.user!.userId);
  res.json({ success: true, data: user });
};