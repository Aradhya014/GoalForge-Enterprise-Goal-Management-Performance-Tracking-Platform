// src/modules/goals/goals.schema.ts
import { z } from 'zod';

export const createGoalSchema = z.object({
  cycleId: z.string().min(1),
  thrustArea: z.string().min(2).max(100),
  title: z.string().min(3).max(200),
  description: z.string().max(1000).optional(),
  uomType: z.enum(['MIN', 'MAX', 'TIMELINE', 'ZERO']),
  targetValue: z.number().nonnegative(),
  targetDate: z.string().datetime().optional(),
  weightage: z.number().min(10).max(100),
});

export const updateGoalSchema = createGoalSchema.partial().omit({ cycleId: true });

export const approveGoalSchema = z.object({
  action: z.enum(['approve', 'rework']),
  comment: z.string().max(500).optional(),
  cycleId: z.string().min(1),
});