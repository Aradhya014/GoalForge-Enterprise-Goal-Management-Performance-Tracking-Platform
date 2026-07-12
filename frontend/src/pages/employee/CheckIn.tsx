// src/pages/employee/CheckIn.tsx
import { useState } from 'react';
import { ClipboardCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { useMyGoals, useActiveCycle } from '@/hooks/useGoals';
import { useUpsertAchievement } from '@/hooks/useCheckins';
import { useAuthStore } from '@/store/authStore';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { GoalStatusBadge } from '@/components/shared/StatusBadge';
import { ScorePill } from '@/components/shared/ScorePill';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PERIOD_LABELS, UOM_SHORT } from '@/lib/utils';
import type { CheckinPeriod, Goal, ProgressStatus } from '@/types';

const PERIODS: CheckinPeriod[] = ['Q1', 'Q2', 'Q3', 'Q4_ANNUAL'];
const PROGRESS_OPTIONS: { value: ProgressStatus; label: string }[] = [
  { value: 'NOT_STARTED', label: 'Not Started' },
  { value: 'ON_TRACK', label: '✅ On Track' },
  { value: 'COMPLETED', label: '🏆 Completed' },
  { value: 'AT_RISK', label: '⚠️ At Risk' },
];

function GoalCheckinRow({ goal, period }: { goal: Goal; period: CheckinPeriod }) {
  const [expanded, setExpanded] = useState(false);
  const existing = goal.achievements?.find((a) => a.period === period);
  const upsert = useUpsertAchievement();

  const [actual, setActual] = useState(String(existing?.actualValue ?? ''));
  const [completionDate, setCompletionDate] = useState(existing?.completionDate?.slice(0, 10) ?? '');
  const [status, setStatus] = useState<ProgressStatus>(existing?.progressStatus ?? 'NOT_STARTED');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await upsert.mutateAsync({
        goalId: goal.id,
        period,
        actualValue: goal.uomType !== 'TIMELINE' ? Number(actual) : undefined,
        completionDate: goal.uomType === 'TIMELINE' ? new Date(completionDate).toISOString() : undefined,
        progressStatus: status,
        notes,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      {/* Row header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 transition-colors"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-medium">{goal.thrustArea}</span>
            <span className="text-xs text-gray-400">{UOM_SHORT[goal.uomType]}</span>
            <GoalStatusBadge status={goal.status} />
          </div>
          <p className="text-sm font-medium text-gray-900 mt-1 truncate">{goal.title}</p>
          <p className="text-xs text-gray-500">Target: {goal.targetValue} · Weight: {goal.weightage}%</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {existing && <ScorePill score={existing.computedScore} size="sm" />}
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {/* Expanded form */}
      {expanded && (
        <div className="border-t border-gray-100 p-4 bg-gray-50">
          {goal.status !== 'LOCKED' ? (
            <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              ⚠️ This goal must be locked before check-ins can be submitted.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {goal.uomType === 'TIMELINE' ? (
                <div>
                  <Label className="mb-1 block">Completion Date</Label>
                  <Input type="date" value={completionDate} onChange={(e) => setCompletionDate(e.target.value)} />
                </div>
              ) : (
                <div>
                  <Label className="mb-1 block">Actual Value</Label>
                  <Input type="number" value={actual} onChange={(e) => setActual(e.target.value)} placeholder={`Target: ${goal.targetValue}`} />
                </div>
              )}
              <div>
                <Label className="mb-1 block">Progress Status</Label>
                <Select value={status} onChange={(e) => setStatus(e.target.value as ProgressStatus)} options={PROGRESS_OPTIONS} />
              </div>
              <div className="col-span-2">
                <Label className="mb-1 block">Notes / Comments</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any context or blockers..." rows={2} />
              </div>
              <div className="col-span-2 flex justify-end">
                <Button onClick={handleSave} isLoading={saving} size="sm">Save Achievement</Button>
              </div>
            </div>
          )}

          {/* Manager comments */}
          {existing?.comments && existing.comments.length > 0 && (
            <div className="mt-4 border-t border-gray-200 pt-4 space-y-2">
              <p className="text-xs font-semibold text-gray-600">Manager Comments</p>
              {existing.comments.map((c) => (
                <div key={c.id} className="bg-white rounded-lg border border-gray-200 p-3">
                  <div className="flex items-center gap-1 mb-1">
                    <span className="text-xs font-medium text-gray-700">{c.author.name}</span>
                    <span className="text-xs text-blue-600">({c.author.role})</span>
                  </div>
                  <p className="text-xs text-gray-600">{c.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function CheckInPage() {
  const { user } = useAuthStore();
  const { data: cycle } = useActiveCycle();
  const { data: goals, isLoading } = useMyGoals(cycle?.id);
  const [activePeriod, setActivePeriod] = useState<CheckinPeriod>('Q1');

  if (isLoading) return <PageLoader />;

  const lockedGoals = goals?.filter((g) => g.status === 'LOCKED') ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Check-in</h1>
        <p className="text-sm text-gray-500">{cycle?.name} · Record your quarterly achievements</p>
      </div>

      {/* Period selector */}
      <div className="flex gap-2 flex-wrap">
        {PERIODS.map((p) => (
          <button
            key={p}
            onClick={() => setActivePeriod(p)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              activePeriod === p
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
            }`}
          >
            {PERIOD_LABELS[p]}
          </button>
        ))}
      </div>

      {/* Goal list */}
      {!lockedGoals.length ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No locked goals"
          description="Your manager must approve and lock your goals before you can submit check-ins."
        />
      ) : (
        <div className="space-y-3">
          {lockedGoals.map((g) => (
            <GoalCheckinRow key={g.id} goal={g} period={activePeriod} />
          ))}
        </div>
      )}
    </div>
  );
}
