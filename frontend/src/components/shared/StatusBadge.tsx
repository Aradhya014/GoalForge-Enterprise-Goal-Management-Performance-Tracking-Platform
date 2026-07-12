// src/components/shared/StatusBadge.tsx
import { cn, GOAL_STATUS_COLORS, GOAL_STATUS_LABELS, PROGRESS_COLORS } from '@/lib/utils';
import type { GoalStatus, ProgressStatus } from '@/types';

export function GoalStatusBadge({ status }: { status: GoalStatus }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold', GOAL_STATUS_COLORS[status])}>
      {status === 'LOCKED' && '🔒 '}
      {GOAL_STATUS_LABELS[status]}
    </span>
  );
}

export function ProgressBadge({ status }: { status: ProgressStatus }) {
  const labels: Record<ProgressStatus, string> = {
    NOT_STARTED: 'Not Started',
    ON_TRACK: '✅ On Track',
    COMPLETED: '🏆 Completed',
    AT_RISK: '⚠️ At Risk',
  };
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold', PROGRESS_COLORS[status])}>
      {labels[status]}
    </span>
  );
}
