// src/pages/manager/TeamGoals.tsx
import { useState } from 'react';
import { CheckCircle2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useTeamGoals, useActiveCycle, useApproveGoals } from '@/hooks/useGoals';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { GoalStatusBadge } from '@/components/shared/StatusBadge';
import { ScorePill } from '@/components/shared/ScorePill';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { UOM_SHORT, PERIOD_LABELS } from '@/lib/utils';
import type { Goal } from '@/types';

function EmployeeGoalGroup({ goals, cycleId }: { goals: Goal[]; cycleId: string }) {
  const [expanded, setExpanded] = useState(true);
  const [comment, setComment] = useState('');
  const [actionGoal, setActionGoal] = useState<Goal | null>(null);
  const approve = useApproveGoals();

  const employee = goals[0]?.employee;
  const submitted = goals.filter((g) => g.status === 'SUBMITTED');
  const hasSubmitted = submitted.length > 0;

  const handleApprove = async (action: 'approve' | 'rework') => {
    if (!employee) return;
    await approve.mutateAsync({ employeeId: employee.id, cycleId, action, comment });
    setComment('');
    setActionGoal(null);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      {/* Employee header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors border-b border-gray-100"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold">
            {employee?.name.charAt(0)}
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-gray-900">{employee?.name}</p>
            <p className="text-xs text-gray-500">{employee?.email}</p>
          </div>
          {hasSubmitted && (
            <span className="ml-2 bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">
              {submitted.length} pending review
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">{goals.length} goals</span>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="p-5 space-y-3">
          {/* Goals table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 border-b border-gray-100">
                  <th className="text-left py-2 font-semibold">Thrust Area / Title</th>
                  <th className="text-left py-2 font-semibold">UoM</th>
                  <th className="text-right py-2 font-semibold">Target</th>
                  <th className="text-right py-2 font-semibold">Weight</th>
                  <th className="text-center py-2 font-semibold">Status</th>
                  <th className="text-right py-2 font-semibold">Score</th>
                </tr>
              </thead>
              <tbody>
                {goals.map((g) => (
                  <tr key={g.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-2.5 pr-4">
                      <p className="text-xs font-medium text-blue-600">{g.thrustArea}</p>
                      <p className="font-medium text-gray-900">{g.title}</p>
                      {g.description && <p className="text-xs text-gray-500 line-clamp-1">{g.description}</p>}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-gray-600">{UOM_SHORT[g.uomType]}</td>
                    <td className="py-2.5 pr-3 text-right font-medium">{g.targetValue}</td>
                    <td className="py-2.5 pr-3 text-right">{g.weightage}%</td>
                    <td className="py-2.5 pr-3 text-center"><GoalStatusBadge status={g.status} /></td>
                    <td className="py-2.5 text-right">
                      {g.achievements?.slice(-1)[0]
                        ? <ScorePill score={g.achievements.slice(-1)[0].computedScore} size="sm" />
                        : <span className="text-xs text-gray-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Approve/Reject section */}
          {hasSubmitted && (
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-4 mt-4">
              <p className="text-sm font-semibold text-blue-800 mb-3">
                Review {submitted.length} submitted goal{submitted.length > 1 ? 's' : ''}
              </p>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Optional: Add feedback comment for the employee..."
                rows={2}
                className="mb-3 bg-white"
              />
              <div className="flex gap-2">
                <Button
                  onClick={() => handleApprove('approve')}
                  isLoading={approve.isPending}
                  className="gap-1.5 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve & Lock
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleApprove('rework')}
                  isLoading={approve.isPending}
                  className="gap-1.5 text-orange-600 border-orange-200 hover:bg-orange-50"
                >
                  <XCircle className="w-4 h-4" />
                  Request Rework
                </Button>
              </div>
            </div>
          )}

          {/* Achievement summary */}
          {goals.some((g) => g.achievements?.length) && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-gray-600 mb-2">Check-in History</p>
              <div className="grid grid-cols-4 gap-2">
                {(['Q1','Q2','Q3','Q4_ANNUAL'] as const).map((p) => {
                  const achievements = goals.map((g) => g.achievements?.find((a) => a.period === p)).filter(Boolean);
                  const submitted = achievements.filter((a) => a?.submittedAt).length;
                  return (
                    <div key={p} className="text-center bg-gray-50 rounded-lg p-2 border border-gray-100">
                      <p className="text-xs font-medium text-gray-500">{PERIOD_LABELS[p]}</p>
                      <p className="text-sm font-bold text-gray-900 mt-1">{submitted}/{goals.filter(g=>g.status==='LOCKED').length}</p>
                      <p className="text-xs text-gray-400">submitted</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function TeamGoalsPage() {
  const { data: cycle } = useActiveCycle();
  const { data: teamGoals, isLoading } = useTeamGoals(cycle?.id);

  if (isLoading) return <PageLoader />;

  // Group by employee
  const byEmployee = (teamGoals ?? []).reduce<Record<string, Goal[]>>((acc, g) => {
    const id = g.employee?.id ?? 'unknown';
    if (!acc[id]) acc[id] = [];
    acc[id].push(g);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Team Goals</h1>
        <p className="text-sm text-gray-500">{cycle?.name} · Review and approve team goals</p>
      </div>

      <div className="space-y-4">
        {Object.entries(byEmployee).map(([empId, goals]) => (
          <EmployeeGoalGroup key={empId} goals={goals} cycleId={cycle?.id ?? ''} />
        ))}
        {Object.keys(byEmployee).length === 0 && (
          <div className="text-center py-16 text-sm text-gray-400">No team goals found for this cycle.</div>
        )}
      </div>
    </div>
  );
}
