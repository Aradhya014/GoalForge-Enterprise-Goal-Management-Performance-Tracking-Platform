// src/modules/goals/goals.routes.ts
import { Router } from 'express';
import * as ctrl from './goals.controller';
import { authenticate, requireEmployee, requireManager, requireAdmin } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createGoalSchema, updateGoalSchema, approveGoalSchema } from './goals.schema';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Employee
router.get('/my', requireEmployee, ctrl.getMyGoals);
router.post('/', requireEmployee, validate(createGoalSchema), ctrl.createGoal);
router.put('/:id', requireEmployee, validate(updateGoalSchema), ctrl.updateGoal);
router.delete('/:id', requireEmployee, ctrl.deleteGoal);
router.post('/submit', requireEmployee, ctrl.submitGoals);

// Manager
router.get('/team', requireManager, ctrl.getTeamGoals);
router.post('/:employeeId/approve', requireManager, validate(approveGoalSchema), ctrl.approveGoals);

// Admin
router.get('/all', requireAdmin, ctrl.getAllGoals);

// Shared
router.get('/cycles/active', requireEmployee, ctrl.getActiveCycle);

export default router;