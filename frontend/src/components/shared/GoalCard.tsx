// src/components/shared/GoalCard.tsx
import type { Goal } from '@/types';
import { GoalStatusBadge } from './StatusBadge';
import { ScorePill } from './ScorePill';
import { UOM_SHORT, PERIOD_LABELS } from '@/lib/utils';

interface GoalCardProps {
  goal: Goal;
  actions?: React.ReactNode;
}

export function GoalCard({ goal, actions }: GoalCardProps) {
  const latestAchievement = goal.achievements?.slice(-1)[0];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
              {goal.thrustArea}
            </span>
            <span className="text-xs text-gray-400">{UOM_SHORT[goal.uomType]}</span>
          </div>
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">{goal.title}</h3>
        </div>
        <GoalStatusBadge status={goal.status} />
      </div>

      {/* Target & Weightage */}
      <div className="flex items-center gap-4 text-xs text-gray-600 mb-3">
        <span>Target: <strong className="text-gray-900">{goal.targetValue}</strong></span>
        <span>Weight: <strong className="text-gray-900">{goal.weightage}%</strong></span>
        {goal.employee && (
          <span>By: <strong className="text-gray-900">{goal.employee.name}</strong></span>
        )}
      </div>

      {/* Latest achievement */}
      {latestAchievement && (
        <div className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 mb-3">
          <span className="text-xs text-gray-500">
            {PERIOD_LABELS[latestAchievement.period]}
          </span>
          <div className="flex items-center gap-2">
            {latestAchievement.actualValue != null && (
              <span className="text-xs font-medium text-gray-700">
                Actual: {latestAchievement.actualValue}
              </span>
            )}
            <ScorePill score={latestAchievement.computedScore} size="sm" />
          </div>
        </div>
      )}

      {/* Achievements bar */}
      {goal.achievements?.length > 0 && (
        <div className="flex gap-1 mb-3">
          {(['Q1', 'Q2', 'Q3', 'Q4_ANNUAL'] as const).map((p) => {
            const a = goal.achievements.find((ach) => ach.period === p);
            return (
              <div
                key={p}
                title={`${PERIOD_LABELS[p]}: ${a ? `${((a.computedScore ?? 0) * 100).toFixed(0)}%` : 'Pending'}`}
                className={`flex-1 h-1.5 rounded-full ${
                  !a ? 'bg-gray-100'
                  : (a.computedScore ?? 0) >= 1 ? 'bg-green-500'
                  : (a.computedScore ?? 0) >= 0.75 ? 'bg-blue-500'
                  : (a.computedScore ?? 0) >= 0.5 ? 'bg-yellow-400'
                  : 'bg-red-400'
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Actions */}
      {actions && <div className="flex items-center gap-2 pt-2 border-t border-gray-100">{actions}</div>}
    </div>
  );
}
