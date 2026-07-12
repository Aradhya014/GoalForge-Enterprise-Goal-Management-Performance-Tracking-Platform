// src/pages/employee/Dashboard.tsx
import { Target, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useMyGoals, useActiveCycle } from '@/hooks/useGoals';
import { StatCard } from '@/components/shared/StatCard';
import { GoalCard } from '@/components/shared/GoalCard';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function EmployeeDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { data: cycle } = useActiveCycle();
  const { data: goals, isLoading } = useMyGoals(cycle?.id);

  if (isLoading) return <PageLoader />;

  const total = goals?.length ?? 0;
  const locked = goals?.filter((g) => g.status === 'LOCKED').length ?? 0;
  const draft = goals?.filter((g) => g.status === 'DRAFT').length ?? 0;
  const submitted = goals?.filter((g) => g.status === 'SUBMITTED').length ?? 0;

  // Compute overall score from latest achievements
  const scored = goals?.filter((g) => g.achievements?.some((a) => a.computedScore != null)) ?? [];
  const avgScore = scored.length
    ? scored.reduce((sum, g) => {
        const latest = g.achievements?.slice(-1)[0];
        return sum + (latest?.computedScore ?? 0) * g.weightage;
      }, 0) / scored.reduce((sum, g) => sum + g.weightage, 0)
    : null;

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {cycle ? `${cycle.name} • Goal cycle active` : 'No active goal cycle'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Goals" value={total} icon={Target} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Locked" value={locked} subtitle="Approved by manager" icon={CheckCircle2} iconBg="bg-green-50" iconColor="text-green-600" />
        <StatCard title="Pending" value={submitted} subtitle="Awaiting approval" icon={Clock} iconBg="bg-yellow-50" iconColor="text-yellow-600" />
        <StatCard
          title="Avg Score"
          value={avgScore != null ? `${(avgScore * 100).toFixed(1)}%` : '—'}
          subtitle="Weighted performance"
          icon={TrendingUp}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
        />
      </div>

      {/* Weightage progress */}
      {goals && goals.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-900">Weightage Allocation</h2>
            <span className="text-xs text-gray-500">
              {goals.reduce((s, g) => s + g.weightage, 0)}% / 100%
            </span>
          </div>
          <div className="flex h-3 rounded-full overflow-hidden bg-gray-100">
            {goals.map((g, i) => (
              <div
                key={g.id}
                title={`${g.title}: ${g.weightage}%`}
                style={{ width: `${g.weightage}%` }}
                className={[
                  'transition-all',
                  ['bg-blue-500','bg-indigo-500','bg-violet-500','bg-purple-500','bg-fuchsia-500','bg-pink-500','bg-rose-500','bg-orange-500'][i % 8],
                ].join(' ')}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {goals.map((g, i) => (
              <span key={g.id} className="flex items-center gap-1 text-xs text-gray-600">
                <span className={`w-2 h-2 rounded-full ${['bg-blue-500','bg-indigo-500','bg-violet-500','bg-purple-500','bg-fuchsia-500','bg-pink-500','bg-rose-500','bg-orange-500'][i % 8]}`} />
                {g.thrustArea} ({g.weightage}%)
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Goals */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-900">My Goals</h2>
          <Button variant="outline" size="sm" onClick={() => navigate('/employee/goal-sheet')}>
            View all
          </Button>
        </div>

        {!goals?.length ? (
          <EmptyState
            icon={Target}
            title="No goals yet"
            description="Start by setting your goals for this cycle."
            action={<Button size="sm" onClick={() => navigate('/employee/goal-sheet')}>Set Goals</Button>}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {goals.slice(0, 3).map((g) => <GoalCard key={g.id} goal={g} />)}
          </div>
        )}
      </div>

      {/* Draft reminder */}
      {draft > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <span className="text-lg">⚠️</span>
          <div>
            <p className="text-sm font-semibold text-amber-800">You have {draft} draft goal{draft > 1 ? 's' : ''}</p>
            <p className="text-xs text-amber-700 mt-0.5">Submit your goals for manager approval before the deadline.</p>
            <Button size="sm" className="mt-2 bg-amber-600 hover:bg-amber-700" onClick={() => navigate('/employee/goal-sheet')}>
              Review & Submit
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
