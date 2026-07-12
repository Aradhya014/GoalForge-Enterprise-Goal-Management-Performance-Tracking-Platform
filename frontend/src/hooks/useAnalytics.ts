// src/hooks/useAnalytics.ts
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import type { ApiResponse } from '@/types';

export function useOrgOverview(cycleId?: string) {
  return useQuery({
    queryKey: ['analytics', 'overview', cycleId],
    queryFn: () =>
      apiGet<ApiResponse<{
        totalEmployees: number;
        totalGoals: number;
        approvedGoals: number;
        pendingApproval: number;
        approvalRate: number;
        thrustAreaDistribution: { name: string; count: number }[];
        uomDistribution: { type: string; count: number }[];
      }>>('/analytics/overview', cycleId ? { cycleId } : {}),
    select: (d) => d.data,
  });
}

export function useAchievementReport(cycleId?: string) {
  return useQuery({
    queryKey: ['analytics', 'report', cycleId],
    queryFn: () =>
      apiGet<ApiResponse<Record<string, unknown>[]>>('/analytics/achievement-report', cycleId ? { cycleId } : {}),
    select: (d) => d.data,
  });
}

export function useDeptHeatmap(cycleId?: string) {
  return useQuery({
    queryKey: ['analytics', 'heatmap', cycleId],
    queryFn: () =>
      apiGet<ApiResponse<{ department: string; employeeCount: number; avgScore: number | null }[]>>(
        '/analytics/heatmap', cycleId ? { cycleId } : {},
      ),
    select: (d) => d.data,
  });
}

export function useAuditLogs(params: { page?: number; entityType?: string; from?: string; to?: string }) {
  return useQuery({
    queryKey: ['analytics', 'audit', params],
    queryFn: () =>
      apiGet<ApiResponse<{
        logs: Record<string, unknown>[];
        total: number; page: number; totalPages: number;
      }>>('/analytics/audit-logs', params),
    select: (d) => d.data,
  });
}

export function useManagerEffectiveness(cycleId?: string) {
  return useQuery({
    queryKey: ['analytics', 'managers', cycleId],
    queryFn: () =>
      apiGet<ApiResponse<{ manager: string; email: string; teamSize: number; checkinCompletionRate: number }[]>>(
        '/analytics/manager-effectiveness', cycleId ? { cycleId } : {},
      ),
    select: (d) => d.data,
  });
}

export function useAllUsers() {
  return useQuery({
    queryKey: ['users', 'all'],
    queryFn: () => apiGet<ApiResponse<Record<string, unknown>[]>>('/users'),
    select: (d) => d.data,
  });
}

export function useTeamMembers() {
  return useQuery({
    queryKey: ['users', 'team'],
    queryFn: () => apiGet<ApiResponse<Record<string, unknown>[]>>('/users/team'),
    select: (d) => d.data,
  });
}