// src/modules/checkins/checkins.service.ts
import { CheckinPeriod, ProgressStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { computeScore } from '../../utils/scoreCalculator';
import { createAuditLog } from '../../utils/audit';
import { cache } from '../../config/redis';
import type { JwtPayload } from '../../middleware/auth';

function getCurrentPeriod(): CheckinPeriod | null {
  const month = new Date().getMonth() + 1; // 1-12
  if (month >= 5 && month <= 6) return CheckinPeriod.GOAL_SETTING;
  if (month >= 7 && month <= 9) return CheckinPeriod.Q1;
  if (month >= 10 && month <= 12) return CheckinPeriod.Q2;
  if (month >= 1 && month <= 3) return CheckinPeriod.Q3;
  return CheckinPeriod.Q4_ANNUAL; // April
}

export async function upsertAchievement(
  goalId: string,
  data: {
    period?: CheckinPeriod;
    actualValue?: number;
    completionDate?: string;
    progressStatus: ProgressStatus;
    notes?: string;
  },
  requestUser: JwtPayload,
) {
  const goal = await prisma.goal.findUnique({
    where: { id: goalId },
    include: { employee: true },
  });

  if (!goal) throw new AppError('Goal not found', 404);

  // Employees can only update their own goals
  if (requestUser.role === 'EMPLOYEE' && goal.employeeId !== requestUser.userId) {
    throw new AppError('Unauthorized', 403);
  }

  const period = data.period ?? getCurrentPeriod() ?? CheckinPeriod.Q1;

  // Compute score
  const score = computeScore({
    uomType: goal.uomType,
    targetValue: goal.targetValue,
    actualValue: data.actualValue,
    targetDate: goal.targetDate,
    completionDate: data.completionDate ? new Date(data.completionDate) : null,
  });

  const achievement = await prisma.achievement.upsert({
    where: { goalId_period: { goalId, period } },
    create: {
      goalId,
      period,
      actualValue: data.actualValue,
      completionDate: data.completionDate ? new Date(data.completionDate) : undefined,
      progressStatus: data.progressStatus,
      computedScore: score ?? undefined,
      notes: data.notes,
      submittedAt: new Date(),
    },
    update: {
      actualValue: data.actualValue,
      completionDate: data.completionDate ? new Date(data.completionDate) : undefined,
      progressStatus: data.progressStatus,
      computedScore: score ?? undefined,
      notes: data.notes,
      submittedAt: new Date(),
    },
    include: { goal: { select: { title: true } } },
  });

  await createAuditLog({
    entityType: 'Achievement',
    entityId: achievement.id,
    action: 'UPDATED',
    changedBy: requestUser.userId,
    after: { ...data, computedScore: score },
  });

  await cache.invalidatePattern(`goals:${goal.employeeId}:*`);
  return achievement;
}

export async function addManagerComment(
  achievementId: string,
  comment: string,
  authorId: string,
) {
  const achievement = await prisma.achievement.findUnique({
    where: { id: achievementId },
    include: { goal: { include: { employee: true } } },
  });

  if (!achievement) throw new AppError('Achievement not found', 404);

  const result = await prisma.checkinComment.create({
    data: { achievementId, authorId, comment },
    include: { author: { select: { name: true, role: true } } },
  });

  return result;
}

export async function getEmployeeCheckinSummary(employeeId: string, cycleId: string) {
  const goals = await prisma.goal.findMany({
    where: { employeeId, cycleId },
    include: {
      achievements: {
        orderBy: { period: 'asc' },
        include: { comments: { include: { author: { select: { name: true, role: true } } } } },
      },
    },
  });

  return goals;
}

export async function getCheckinCompletionRates(cycleId: string) {
  const periods = Object.values(CheckinPeriod);

  const result = await Promise.all(
    periods.map(async (period) => {
      const totalEmployees = await prisma.user.count({ where: { role: 'EMPLOYEE' } });
      const completed = await prisma.achievement.groupBy({
        by: ['goalId'],
        where: { period, submittedAt: { not: null } },
        _count: true,
      });

      return {
        period,
        totalEmployees,
        completed: completed.length,
        rate: totalEmployees ? (completed.length / totalEmployees) * 100 : 0,
      };
    }),
  );

  return result;
}