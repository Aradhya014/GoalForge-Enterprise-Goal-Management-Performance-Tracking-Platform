// src/hooks/useGoals.ts
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';
import type { ApiResponse, Goal, GoalCycle } from '@/types';

export function useMyGoals(cycleId?: string) {
  return useQuery({
    queryKey: ['goals', 'my', cycleId],
    queryFn: () => apiGet<ApiResponse<Goal[]>>('/goals/my', cycleId ? { cycleId } : {}),
    select: (d) => d.data,
  });
}

export function useTeamGoals(cycleId?: string) {
  return useQuery({
    queryKey: ['goals', 'team', cycleId],
    queryFn: () => apiGet<ApiResponse<Goal[]>>('/goals/team', cycleId ? { cycleId } : {}),
    select: (d) => d.data,
  });
}

export function useAllGoals(filters?: { cycleId?: string; department?: string; status?: string }) {
  return useQuery({
    queryKey: ['goals', 'all', filters],
    queryFn: () => apiGet<ApiResponse<Goal[]>>('/goals/all', filters),
    select: (d) => d.data,
  });
}

export function useActiveCycle() {
  return useQuery({
    queryKey: ['cycles', 'active'],
    queryFn: () => apiGet<ApiResponse<GoalCycle | null>>('/goals/cycles/active'),
    select: (d) => d.data,
    staleTime: 1000 * 60 * 10,
  });
}

export function useCreateGoal() {
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => apiPost('/goals', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}

export function useUpdateGoal() {
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Record<string, unknown>) =>
      apiPut(`/goals/${id}`, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['goals'] }),
  });
}

export function useDeleteGoal() {
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/goals/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['goals'] }),
  });
}

export function useSubmitGoals() {
  return useMutation({
    mutationFn: (cycleId: string) => apiPost('/goals/submit', { cycleId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['goals'] }),
  });
}

export function useApproveGoals() {
  return useMutation({
    mutationFn: ({
      employeeId, cycleId, action, comment,
    }: { employeeId: string; cycleId: string; action: 'approve' | 'rework'; comment?: string }) =>
      apiPost(`/goals/${employeeId}/approve`, { cycleId, action, comment }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['goals'] }),
  });
}