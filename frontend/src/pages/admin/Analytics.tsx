// src/pages/admin/Analytics.tsx
import { useOrgOverview, useAchievementReport, useManagerEffectiveness } from '@/hooks/useAnalytics';
import { useActiveCycle } from '@/hooks/useGoals';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { ScorePill } from '@/components/shared/ScorePill';
import { Button } from '@/components/ui/button';
import { downloadCsv } from '@/lib/utils';
import { Download } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line,
} from 'recharts';

export function AnalyticsPage() {
  const { data: cycle } = useActiveCycle();
  const { data: overview, isLoading } = useOrgOverview(cycle?.id);
  const { data: report } = useAchievementReport(cycle?.id);
  const { data: managers } = useManagerEffectiveness(cycle?.id);

  if (isLoading) return <PageLoader />;

  const handleExport = () => {
    if (!report?.length) return;
    downloadCsv(report as Record<string, unknown>[], `atomquest-report-${cycle?.name ?? 'export'}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Analytics & Reports</h1>
          <p className="text-sm text-gray-500">{cycle?.name} · Deep-dive performance data</p>
        </div>
        <Button variant="outline" onClick={handleExport} className="gap-1.5">
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Employees', value: overview?.totalEmployees ?? 0 },
          { label: 'Goals Locked', value: overview?.approvedGoals ?? 0 },
          { label: 'Approval Rate', value: `${overview?.approvalRate ?? 0}%` },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Manager effectiveness */}
      {managers?.length ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Manager Check-in Completion Rate</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={managers} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="manager" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
              <Tooltip formatter={(v) => `${v}%`} />
              <Bar dataKey="checkinCompletionRate" fill="#6366F1" radius={[4, 4, 0, 0]} name="Completion Rate" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : null}

      {/* Achievement report table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Achievement Report</h2>
          <span className="text-xs text-gray-500">{report?.length ?? 0} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 border-b border-gray-100">
                {['Employee','Department','Thrust Area','Goal','UoM','Target','Weight','Q1','Q2','Q3','Annual'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report?.slice(0, 50).map((row, i) => {
                const r = row as {
                  employee: string; department: string; thrustArea: string;
                  goalTitle: string; uomType: string; targetValue: number; weightage: number;
                  achievements: { period: string; score: string }[];
                };
                return (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-medium text-gray-900">{r.employee}</td>
                    <td className="px-4 py-2.5 text-gray-600">{r.department}</td>
                    <td className="px-4 py-2.5">
                      <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded text-xs">{r.thrustArea}</span>
                    </td>
                    <td className="px-4 py-2.5 text-gray-900 max-w-[180px] truncate">{r.goalTitle}</td>
                    <td className="px-4 py-2.5 text-gray-500">{r.uomType}</td>
                    <td className="px-4 py-2.5 font-medium">{r.targetValue}</td>
                    <td className="px-4 py-2.5">{r.weightage}%</td>
                    {(['Q1','Q2','Q3','Q4_ANNUAL']).map((p) => {
                      const a = r.achievements?.find((ach) => ach.period === p);
                      return (
                        <td key={p} className="px-4 py-2.5 text-center">
                          {a ? <span className={`font-medium ${a.score === 'N/A' ? 'text-gray-400' : 'text-gray-900'}`}>{a.score}</span> : <span className="text-gray-300">—</span>}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              {!report?.length && (
                <tr><td colSpan={11} className="text-center py-8 text-gray-400">No data available</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
