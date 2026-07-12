// src/pages/admin/Dashboard.tsx
import { BarChart3, Users, Target, TrendingUp } from 'lucide-react';
import { useOrgOverview, useDeptHeatmap } from '@/hooks/useAnalytics';
import { useActiveCycle } from '@/hooks/useGoals';
import { StatCard } from '@/components/shared/StatCard';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';

const PIE_COLORS = ['#3B82F6','#6366F1','#8B5CF6','#EC4899','#F59E0B','#10B981','#F97316','#EF4444'];

export function AdminDashboard() {
  const { data: cycle } = useActiveCycle();
  const { data: overview, isLoading } = useOrgOverview(cycle?.id);
  const { data: heatmap } = useDeptHeatmap(cycle?.id);

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500">{cycle?.name} · Organisation-wide overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Employees" value={overview?.totalEmployees ?? 0} icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Total Goals" value={overview?.totalGoals ?? 0} icon={Target} iconBg="bg-indigo-50" iconColor="text-indigo-600" />
        <StatCard title="Approval Rate" value={`${overview?.approvalRate ?? 0}%`} icon={TrendingUp} iconBg="bg-green-50" iconColor="text-green-600" />
        <StatCard title="Pending" value={overview?.pendingApproval ?? 0} subtitle="Awaiting manager" icon={BarChart3} iconBg="bg-yellow-50" iconColor="text-yellow-600" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Thrust Area Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Goals by Thrust Area</h2>
          {overview?.thrustAreaDistribution?.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={overview.thrustAreaDistribution} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-gray-400 text-center py-10">No data yet</p>}
        </div>

        {/* UoM Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">UoM Type Distribution</h2>
          {overview?.uomDistribution?.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={overview.uomDistribution} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={80} label>
                  {overview.uomDistribution.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-gray-400 text-center py-10">No data yet</p>}
        </div>
      </div>

      {/* Department Heatmap */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Department Performance Heatmap</h2>
        {heatmap?.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {heatmap.map((dept) => (
              <div
                key={dept?.department}
                className={`rounded-xl border p-4 text-center ${
                  dept?.avgScore == null ? 'bg-gray-50 border-gray-200'
                    : dept.avgScore >= 0.9 ? 'bg-green-50 border-green-200'
                    : dept.avgScore >= 0.7 ? 'bg-blue-50 border-blue-200'
                    : dept.avgScore >= 0.5 ? 'bg-yellow-50 border-yellow-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <p className="text-xs font-semibold text-gray-700 mb-1">{dept?.department}</p>
                <p className="text-xl font-bold text-gray-900">
                  {dept?.avgScore != null ? `${(dept.avgScore * 100).toFixed(0)}%` : '—'}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{dept?.employeeCount} members</p>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-gray-400 text-center py-6">No department data</p>}
      </div>
    </div>
  );
}
