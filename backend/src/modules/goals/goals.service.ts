// src/modules/goals/goals.service.ts
import { GoalStatus, Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { createAuditLog } from '../../utils/audit';
import { cache } from '../../config/redis';
import type { JwtPayload } from '../../middleware/auth';

// ─── Validation Rules ─────────────────────────────────────────────────────────
const MAX_GOALS = 8;
const MIN_WEIGHTAGE = 10;
const TOTAL_WEIGHTAGE = 100;

async function validateWeightageConstraints(
  employeeId: string,
  cycleId: string,
  newWeightage: number,
  excludeGoalId?: string,
) {
  const existingGoals = await prisma.goal.findMany({
    where: {
      employeeId,
      cycleId,
      status: { not: GoalStatus.DRAFT },
      ...(excludeGoalId ? { id: { not: excludeGoalId } } : {}),
    },
    select: { id: true, weightage: true },
  });

  const currentTotal = existingGoals.reduce((sum, g) => sum + g.weightage, 0);

  if (currentTotal + newWeightage > TOTAL_WEIGHTAGE) {
    throw new AppError(
      `Total weightage would exceed 100%. Current: ${currentTotal}%, Adding: ${newWeightage}%`,
      400,
    );
  }

  if (newWeightage < MIN_WEIGHTAGE) {
    throw new AppError(`Minimum weightage per goal is ${MIN_WEIGHTAGE}%`, 400);
  }
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export async function createGoal(
  data: {
    cycleId: string;
    thrustArea: string;
    title: string;
    description?: string;
    uomType: string;
    targetValue: number;
    targetDate?: string;
    weightage: number;
  },
  requestUser: JwtPayload,
) {
  // Count existing non-draft goals
  const goalCount = await prisma.goal.count({
    where: { employeeId: requestUser.userId, cycleId: data.cycleId },
  });

  if (goalCount >= MAX_GOALS) {
    throw new AppError(`Maximum of ${MAX_GOALS} goals per employee allowed`, 400);
  }

  await validateWeightageConstraints(requestUser.userId, data.cycleId, data.weightage);

  const goal = await prisma.goal.create({
    data: {
      employeeId: requestUser.userId,
      cycleId: data.cycleId,
      thrustArea: data.thrustArea,
      title: data.title,
      description: data.description,
      uomType: data.uomType as never,
      targetValue: data.targetValue,
      targetDate: data.targetDate ? new Date(data.targetDate) : undefined,
      weightage: data.weightage,
      status: GoalStatus.DRAFT,
    },
    include: { employee: { select: { name: true } }, cycle: true },
  });

  await createAuditLog({
    entityType: 'Goal',
    entityId: goal.id,
    action: 'CREATED',
    changedBy: requestUser.userId,
    after: { ...data },
  });

  await cache.invalidatePattern(`goals:${requestUser.userId}:*`);

  return goal;
}

export async function getMyGoals(userId: string, cycleId?: string) {
  const cacheKey = `goals:${userId}:${cycleId ?? 'all'}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const goals = await prisma.goal.findMany({
    where: {
      employeeId: userId,
      ...(cycleId ? { cycleId } : {}),
    },
    include: {
      achievements: { orderBy: { period: 'asc' } },
      cycle: { select: { name: true, year: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  await cache.set(cacheKey, goals, 120);
  return goals;
}

export async function submitGoals(userId: string, cycleId: string) {
  const draftGoals = await prisma.goal.findMany({
    where: { employeeId: userId, cycleId, status: GoalStatus.DRAFT },
    select: { id: true, weightage: true },
  });

  if (!draftGoals.length) {
    throw new AppError('No draft goals to submit', 400);
  }

  const totalWeight = draftGoals.reduce((sum, g) => sum + g.weightage, 0);
  if (totalWeight !== TOTAL_WEIGHTAGE) {
    throw new AppError(
      `Total weightage must equal 100%. Current: ${totalWeight}%`,
      400,
    );
  }

  const updated = await prisma.goal.updateMany({
    where: { employeeId: userId, cycleId, status: GoalStatus.DRAFT },
    data: { status: GoalStatus.SUBMITTED },
  });

  await cache.invalidatePattern(`goals:${userId}:*`);

  return { submitted: updated.count };
}

export async function approveGoals(
  employeeId: string,
  cycleId: string,
  managerId: string,
  action: 'approve' | 'rework',
  comment?: string,
) {
  const goals = await prisma.goal.findMany({
    where: { employeeId, cycleId, status: GoalStatus.SUBMITTED },
    select: { id: true, employeeId: true },
  });

  if (!goals.length) throw new AppError('No submitted goals found', 404);

  const newStatus = action === 'approve' ? GoalStatus.LOCKED : GoalStatus.REWORK_REQUESTED;
  const now = new Date();

  await prisma.goal.updateMany({
    where: { employeeId, cycleId, status: GoalStatus.SUBMITTED },
    data: {
      status: newStatus,
      managerId,
      ...(action === 'approve' ? { lockedAt: now, lockedBy: managerId } : {}),
    },
  });

  // Create audit for each goal
  await Promise.all(
    goals.map((g) =>
      createAuditLog({
        entityType: 'Goal',
        entityId: g.id,
        action: action === 'approve' ? 'APPROVED' : 'REJECTED',
        changedBy: managerId,
        after: { status: newStatus, comment },
      }),
    ),
  );

  await cache.invalidatePattern(`goals:${employeeId}:*`);
  return { updated: goals.length, status: newStatus };
}

export async function getTeamGoals(managerId: string, cycleId?: string) {
  const teamMembers = await prisma.user.findMany({
    where: { managerId },
    select: { id: true, name: true, email: true, department: true },
  });

  const memberIds = teamMembers.map((m) => m.id);

  const goals = await prisma.goal.findMany({
    where: {
      employeeId: { in: memberIds },
      ...(cycleId ? { cycleId } : {}),
    },
    include: {
      employee: { select: { id: true, name: true, email: true } },
      achievements: { orderBy: { period: 'asc' } },
      cycle: { select: { name: true } },
    },
    orderBy: [{ employee: { name: 'asc' } }, { createdAt: 'asc' }],
  });

  return goals;
}

export async function updateGoal(
  goalId: string,
  updates: Partial<{
    thrustArea: string;
    title: string;
    description: string;
    uomType: string;
    targetValue: number;
    targetDate: string;
    weightage: number;
  }>,
  requestUser: JwtPayload,
) {
  const goal = await prisma.goal.findUnique({ where: { id: goalId } });
  if (!goal) throw new AppError('Goal not found', 404);

  // Only owner or manager/admin can edit; locked goals need admin
  if (goal.status === GoalStatus.LOCKED && requestUser.role !== Role.ADMIN) {
    throw new AppError('Goal is locked. Contact Admin to unlock.', 403);
  }

  if (
    goal.employeeId !== requestUser.userId &&
    requestUser.role === Role.EMPLOYEE
  ) {
    throw new AppError('You can only edit your own goals', 403);
  }

  const before = { ...goal };
  const updated = await prisma.goal.update({
    where: { id: goalId },
    data: {
      ...updates,
      uomType: updates.uomType as never,
      targetDate: updates.targetDate ? new Date(updates.targetDate) : undefined,
    },
  });

  await createAuditLog({
    entityType: 'Goal',
    entityId: goalId,
    action: 'UPDATED',
    changedBy: requestUser.userId,
    before: before as never,
    after: updates as never,
  });

  await cache.invalidatePattern(`goals:${goal.employeeId}:*`);
  return updated;
}

export async function deleteGoal(goalId: string, userId: string) {
  const goal = await prisma.goal.findUnique({ where: { id: goalId } });
  if (!goal) throw new AppError('Goal not found', 404);
  if (goal.employeeId !== userId) throw new AppError('Unauthorized', 403);
  if (goal.status !== GoalStatus.DRAFT) {
    throw new AppError('Only draft goals can be deleted', 400);
  }

  await prisma.goal.delete({ where: { id: goalId } });
  await cache.invalidatePattern(`goals:${userId}:*`);
  return { deleted: true };
}

export async function getActiveCycle() {
  const cycle = await prisma.goalCycle.findFirst({
    where: { isActive: true },
    orderBy: { year: 'desc' },
  });
  return cycle;
}

export async function getAllGoals(filters: {
  cycleId?: string;
  department?: string;
  status?: GoalStatus;
}) {
  return prisma.goal.findMany({
    where: {
      ...(filters.cycleId ? { cycleId: filters.cycleId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.department
        ? { employee: { department: filters.department } }
        : {}),
    },
    include: {
      employee: { select: { id: true, name: true, email: true, department: true } },
      achievements: true,
      cycle: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}