// src/hooks/useCheckins.ts
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiGet, apiPut, apiPost } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';
import type { ApiResponse, Goal } from '@/types';

export function useCheckinSummary(employeeId: string, cycleId: string) {
  return useQuery({
    queryKey: ['checkins', 'summary', employeeId, cycleId],
    queryFn: () =>
      apiGet<ApiResponse<Goal[]>>(`/checkins/summary/${employeeId}`, { cycleId }),
    select: (d) => d.data,
    enabled: !!employeeId && !!cycleId,
  });
}

export function useUpsertAchievement() {
  return useMutation({
    mutationFn: ({ goalId, ...data }: { goalId: string } & Record<string, unknown>) =>
      apiPut(`/checkins/goal/${goalId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
    },
  });
}

export function useAddComment() {
  return useMutation({
    mutationFn: ({ achievementId, comment }: { achievementId: string; comment: string }) =>
      apiPost(`/checkins/comment/${achievementId}`, { comment }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['checkins'] }),
  });
}

export function useCompletionRates(cycleId?: string) {
  return useQuery({
    queryKey: ['checkins', 'completion', cycleId],
    queryFn: () =>
      apiGet<ApiResponse<{ period: string; totalEmployees: number; completed: number; rate: number }[]>>(
        '/checkins/completion-rates', cycleId ? { cycleId } : {},
      ),
    select: (d) => d.data,
  });
}