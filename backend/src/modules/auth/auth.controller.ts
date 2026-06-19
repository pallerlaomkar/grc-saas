import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as authService from './auth.service';

export async function register(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const tokens = await authService.register(req.body.email, req.body.password, req.body.fullName);
    res.status(201).json(tokens);
  } catch (e) { next(e); }
}

export async function login(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const tokens = await authService.login(req.body.email, req.body.password);
    res.json(tokens);
  } catch (e) { next(e); }
}

export async function refresh(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const token = req.body.refreshToken;
    if (!token) return res.status(400).json({ error: 'refreshToken required' });
    const tokens = await authService.refresh(token);
    res.json(tokens);
  } catch (e) { next(e); }
}

export async function logout(_req: AuthRequest, res: Response) {
  res.json({ message: 'Logged out (client should discard tokens)' });
}
