// src/modules/analytics/analytics.service.ts
import { prisma } from '../../config/database';
import { cache } from '../../config/redis';

export async function getOrganizationOverview(cycleId?: string) {
  const cacheKey = `analytics:overview:${cycleId ?? 'all'}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const [
    totalEmployees,
    totalGoals,
    approvedGoals,
    pendingApproval,
    thrustAreaDist,
    uomDist,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'EMPLOYEE', isActive: true } }),
    prisma.goal.count({ where: cycleId ? { cycleId } : {} }),
    prisma.goal.count({ where: { status: 'LOCKED', ...(cycleId ? { cycleId } : {}) } }),
    prisma.goal.count({ where: { status: 'SUBMITTED', ...(cycleId ? { cycleId } : {}) } }),
    prisma.goal.groupBy({
      by: ['thrustArea'],
      _count: true,
      where: cycleId ? { cycleId } : {},
      orderBy: { _count: { thrustArea: 'desc' } },
    }),
    prisma.goal.groupBy({
      by: ['uomType'],
      _count: true,
      where: cycleId ? { cycleId } : {},
    }),
  ]);

  const result = {
    totalEmployees,
    totalGoals,
    approvedGoals,
    pendingApproval,
    approvalRate: totalGoals ? Math.round((approvedGoals / totalGoals) * 100) : 0,
    thrustAreaDistribution: thrustAreaDist.map((t) => ({
      name: t.thrustArea,
      count: t._count,
    })),
    uomDistribution: uomDist.map((u) => ({
      type: u.uomType,
      count: u._count,
    })),
  };

  await cache.set(cacheKey, result, 300);
  return result;
}

export async function getAchievementReport(cycleId: string) {
  const goals = await prisma.goal.findMany({
    where: { cycleId, status: 'LOCKED' },
    include: {
      employee: { select: { id: true, name: true, email: true, department: true } },
      achievements: { orderBy: { period: 'asc' } },
    },
  });

  return goals.map((g) => ({
    employee: g.employee.name,
    email: g.employee.email,
    department: g.employee.department,
    thrustArea: g.thrustArea,
    goalTitle: g.title,
    uomType: g.uomType,
    targetValue: g.targetValue,
    weightage: g.weightage,
    achievements: g.achievements.map((a) => ({
      period: a.period,
      actual: a.actualValue,
      score: a.computedScore ? `${(a.computedScore * 100).toFixed(1)}%` : 'N/A',
      status: a.progressStatus,
    })),
  }));
}

export async function getDepartmentHeatmap(cycleId: string) {
  const departments = await prisma.user.findMany({
    where: { role: 'EMPLOYEE', isActive: true },
    select: { department: true },
    distinct: ['department'],
  });

  const heatmap = await Promise.all(
    departments.map(async ({ department }) => {
      if (!department) return null;

      const employees = await prisma.user.findMany({
        where: { department, role: 'EMPLOYEE' },
        select: { id: true },
      });

      const employeeIds = employees.map((e) => e.id);

      const achievements = await prisma.achievement.findMany({
        where: { goal: { employeeId: { in: employeeIds }, cycleId } },
        select: { computedScore: true, period: true },
      });

      const avgScore =
        achievements.length
          ? achievements.reduce((sum, a) => sum + (a.computedScore ?? 0), 0) /
            achievements.length
          : null;

      return { department, employeeCount: employees.length, avgScore };
    }),
  );

  return heatmap.filter(Boolean);
}

export async function getAuditLogs(filters: {
  entityId?: string;
  entityType?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}) {
  const page = filters.page ?? 1;
  const limit = Math.min(filters.limit ?? 20, 100);
  const skip = (page - 1) * limit;

  const where = {
    ...(filters.entityId ? { entityId: filters.entityId } : {}),
    ...(filters.entityType ? { entityType: filters.entityType } : {}),
    ...(filters.from || filters.to
      ? {
          createdAt: {
            ...(filters.from ? { gte: new Date(filters.from) } : {}),
            ...(filters.to ? { lte: new Date(filters.to) } : {}),
          },
        }
      : {}),
  };

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: { user: { select: { name: true, email: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { logs, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getManagerEffectiveness(cycleId: string) {
  const managers = await prisma.user.findMany({
    where: { role: { in: ['MANAGER', 'ADMIN'] }, isActive: true },
    include: {
      directReports: {
        include: {
          goals: {
            where: { cycleId },
            include: { achievements: { select: { submittedAt: true } } },
          },
        },
      },
    },
  });

  return managers.map((m) => {
    const teamSize = m.directReports.length;
    const submittedCheckins = m.directReports.filter((emp) =>
      emp.goals.some((g) => g.achievements.some((a) => a.submittedAt)),
    ).length;

    return {
      manager: m.name,
      email: m.email,
      teamSize,
      checkinCompletionRate: teamSize ? Math.round((submittedCheckins / teamSize) * 100) : 0,
    };
  });
}