// src/modules/checkins/checkins.routes.ts
import { Router } from 'express';
import * as ctrl from './checkins.controller';
import { authenticate, requireEmployee, requireManager } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.put('/goal/:goalId', requireEmployee, ctrl.upsertAchievement);
router.post('/comment/:achievementId', requireManager, ctrl.addComment);
router.get('/summary/:employeeId', requireEmployee, ctrl.getSummary);
router.get('/completion-rates', requireManager, ctrl.getCompletionRates);

export default router;