// src/modules/analytics/analytics.routes.ts
import { Router } from 'express';
import * as ctrl from './analytics.controller';
import { authenticate, requireAdmin, requireManager } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/overview', requireManager, ctrl.getOverview);
router.get('/achievement-report', requireManager, ctrl.getAchievementReport);
router.get('/heatmap', requireManager, ctrl.getHeatmap);
router.get('/audit-logs', requireAdmin, ctrl.getAuditLogs);
router.get('/manager-effectiveness', requireAdmin, ctrl.getManagerEffectiveness);

export default router;