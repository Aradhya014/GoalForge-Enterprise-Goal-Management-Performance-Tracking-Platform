// src/pages/manager/ManagerCheckin.tsx
import { useState } from 'react';
import { useTeamMembers } from '@/hooks/useAnalytics';
import { useActiveCycle } from '@/hooks/useGoals';
import { useCheckinSummary, useAddComment } from '@/hooks/useCheckins';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { ScorePill } from '@/components/shared/ScorePill';
import { ProgressBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { PERIOD_LABELS, UOM_SHORT } from '@/lib/utils';
import type { CheckinPeriod } from '@/types';

const PERIODS: CheckinPeriod[] = ['Q1', 'Q2', 'Q3', 'Q4_ANNUAL'];

function EmployeeCheckins({ employeeId, employeeName, cycleId }: { employeeId: string; employeeName: string; cycleId: string }) {
  const { data: goals, isLoading } = useCheckinSummary(employeeId, cycleId);
  const addComment = useAddComment();
  const [activePeriod, setActivePeriod] = useState<CheckinPeriod>('Q1');
  const [comments, setComments] = useState<Record<string, string>>({});

  if (isLoading) return <div className="py-4 text-center text-xs text-gray-400">Loading...</div>;

  return (
    <div className="space-y-4">
      {/* Period tabs */}
      <div className="flex gap-2">
        {PERIODS.map((p) => (
          <button key={p} onClick={() => setActivePeriod(p)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${activePeriod === p ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'}`}>
            {PERIOD_LABELS[p]}
          </button>
        ))}
      </div>

      {/* Goals */}
      {goals?.filter(g => g.status === 'LOCKED').map((goal) => {
        const ach = goal.achievements?.find((a) => a.period === activePeriod);
        return (
          <div key={goal.id} className="border border-gray-200 rounded-xl p-4">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{goal.thrustArea}</span>
                <p className="text-sm font-semibold text-gray-900 mt-1">{goal.title}</p>
                <p className="text-xs text-gray-500">{UOM_SHORT[goal.uomType]} · Target: {goal.targetValue} · Weight: {goal.weightage}%</p>
              </div>
              {ach && <ScorePill score={ach.computedScore} />}
            </div>

            {ach ? (
              <div className="bg-gray-50 rounded-lg p-3 mb-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    {ach.actualValue != null && <span className="text-xs"><span className="text-gray-500">Actual:</span> <strong>{ach.actualValue}</strong></span>}
                    <ProgressBadge status={ach.progressStatus} />
                  </div>
                  <span className="text-xs text-gray-400">{ach.submittedAt ? new Date(ach.submittedAt).toLocaleDateString() : 'Not submitted'}</span>
                </div>
                {ach.notes && <p className="text-xs text-gray-600 mt-2 italic">"{ach.notes}"</p>}
              </div>
            ) : (
              <div className="bg-yellow-50 rounded-lg p-3 mb-3 text-xs text-yellow-700 border border-yellow-200">
                Employee hasn't submitted check-in for {PERIOD_LABELS[activePeriod]} yet.
              </div>
            )}

            {/* Existing comments */}
            {ach?.comments?.map((c) => (
              <div key={c.id} className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-2 text-xs">
                <span className="font-semibold text-blue-700">{c.author.name}:</span>
                <span className="text-gray-700 ml-1">{c.comment}</span>
              </div>
            ))}

            {/* Add comment */}
            {ach && (
              <div className="flex gap-2 mt-2">
                <Textarea
                  value={comments[ach.id] ?? ''}
                  onChange={(e) => setComments({ ...comments, [ach.id]: e.target.value })}
                  placeholder="Add feedback for employee..."
                  rows={2}
                  className="text-sm"
                />
                <Button
                  size="sm"
                  className="self-end"
                  isLoading={addComment.isPending}
                  onClick={async () => {
                    const c = comments[ach.id];
                    if (!c?.trim()) return;
                    await addComment.mutateAsync({ achievementId: ach.id, comment: c });
                    setComments({ ...comments, [ach.id]: '' });
                  }}
                >
                  Post
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ManagerCheckinPage() {
  const { data: cycle } = useActiveCycle();
  const { data: team, isLoading } = useTeamMembers();
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);

  if (isLoading) return <PageLoader />;

  const members = (team as { id: string; name: string; email: string }[] | undefined) ?? [];
  const active = selectedEmployee ?? members[0]?.id;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Team Check-ins</h1>
        <p className="text-sm text-gray-500">{cycle?.name} · Review team performance</p>
      </div>

      <div className="flex gap-6">
        {/* Employee list sidebar */}
        <div className="w-48 flex-shrink-0">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Team Members</p>
          <div className="space-y-1">
            {members.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedEmployee(m.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${active === m.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {m.name.charAt(0)}
                </div>
                <span className="truncate">{m.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Check-in details */}
        <div className="flex-1 min-w-0">
          {active ? (
            <>
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                {members.find((m) => m.id === active)?.name}
              </h2>
              <EmployeeCheckins
                employeeId={active}
                employeeName={members.find((m) => m.id === active)?.name ?? ''}
                cycleId={cycle?.id ?? ''}
              />
            </>
          ) : (
            <div className="text-center py-16 text-sm text-gray-400">Select a team member</div>
          )}
        </div>
      </div>
    </div>
  );
}
