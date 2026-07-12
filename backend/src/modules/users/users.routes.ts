// src/modules/users/users.routes.ts
import { Router } from 'express';
import * as ctrl from './users.controller';
import { authenticate, requireAdmin, requireManager } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', requireAdmin, ctrl.getAllUsers);
router.get('/team', requireManager, ctrl.getTeamMembers);
router.get('/:id', requireManager, ctrl.getUser);
router.post('/', requireAdmin, ctrl.createUser);
router.patch('/:id', requireAdmin, ctrl.updateUser);
router.delete('/:id', requireAdmin, ctrl.deactivateUser);

export default router;