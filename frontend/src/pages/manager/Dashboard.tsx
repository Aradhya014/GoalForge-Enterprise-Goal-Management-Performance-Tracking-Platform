// src/pages/manager/Dashboard.tsx
import { Users, Target, Clock, CheckCircle2 } from 'lucide-react';
import { useTeamGoals, useActiveCycle } from '@/hooks/useGoals';
import { useTeamMembers } from '@/hooks/useAnalytics';
import { StatCard } from '@/components/shared/StatCard';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { GoalStatusBadge } from '@/components/shared/StatusBadge';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function ManagerDashboard() {
  const navigate = useNavigate();
  const { data: cycle } = useActiveCycle();
  const { data: teamGoals, isLoading } = useTeamGoals(cycle?.id);
  const { data: teamMembers } = useTeamMembers();

  if (isLoading) return <PageLoader />;

  const pending = teamGoals?.filter((g) => g.status === 'SUBMITTED') ?? [];
  const locked = teamGoals?.filter((g) => g.status === 'LOCKED') ?? [];
  const rework = teamGoals?.filter((g) => g.status === 'REWORK_REQUESTED') ?? [];

  // Group by employee
  const byEmployee = teamGoals?.reduce<Record<string, { name: string; goals: typeof teamGoals }>>((acc, g) => {
    const id = g.employee?.id ?? '';
    if (!acc[id]) acc[id] = { name: g.employee?.name ?? '', goals: [] };
    acc[id].goals.push(g);
    return acc;
  }, {}) ?? {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Manager Dashboard</h1>
        <p className="text-sm text-gray-500">{cycle?.name} · Team overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Team Size" value={teamMembers?.length ?? 0} icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Pending Approval" value={pending.length} subtitle="Need your action" icon={Clock} iconBg="bg-yellow-50" iconColor="text-yellow-600" />
        <StatCard title="Locked" value={locked.length} subtitle="Approved goals" icon={CheckCircle2} iconBg="bg-green-50" iconColor="text-green-600" />
        <StatCard title="Rework" value={rework.length} subtitle="Sent back for revision" icon={Target} iconBg="bg-red-50" iconColor="text-red-600" />
      </div>

      {/* Pending approvals banner */}
      {pending.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-blue-800">
              {pending.length} goal{pending.length > 1 ? 's' : ''} awaiting your approval
            </p>
            <p className="text-xs text-blue-600 mt-0.5">Review and approve or request rework.</p>
          </div>
          <Button size="sm" onClick={() => navigate('/manager/team-goals')}>Review Now</Button>
        </div>
      )}

      {/* Team goal summary table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Team Goal Status</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Employee</th>
                <th className="text-center text-xs font-semibold text-gray-500 px-3 py-3">Total</th>
                <th className="text-center text-xs font-semibold text-gray-500 px-3 py-3">Draft</th>
                <th className="text-center text-xs font-semibold text-gray-500 px-3 py-3">Submitted</th>
                <th className="text-center text-xs font-semibold text-gray-500 px-3 py-3">Locked</th>
                <th className="text-center text-xs font-semibold text-gray-500 px-3 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(byEmployee).map(([id, { name, goals }]) => (
                <tr key={id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold">
                        {name.charAt(0)}
                      </div>
                      <span className="font-medium text-gray-900">{name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center font-medium">{goals.length}</td>
                  <td className="px-3 py-3 text-center text-gray-500">{goals.filter((g) => g.status === 'DRAFT').length}</td>
                  <td className="px-3 py-3 text-center">
                    {goals.filter((g) => g.status === 'SUBMITTED').length > 0 ? (
                      <span className="font-semibold text-blue-600">{goals.filter((g) => g.status === 'SUBMITTED').length}</span>
                    ) : '0'}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className="text-green-600 font-semibold">{goals.filter((g) => g.status === 'LOCKED').length}</span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    {goals.some((g) => g.status === 'SUBMITTED') ? (
                      <Button size="sm" onClick={() => navigate('/manager/team-goals')}>Review</Button>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {Object.keys(byEmployee).length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-sm text-gray-400 py-8">No team goals yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
