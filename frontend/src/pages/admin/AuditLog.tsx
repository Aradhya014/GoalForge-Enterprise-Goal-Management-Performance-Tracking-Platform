// src/pages/admin/AuditLog.tsx
import { useState } from 'react';
import { useAuditLogs } from '@/hooks/useAnalytics';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function AuditLogPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAuditLogs({ page });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Audit Log</h1>
        <p className="text-sm text-gray-500">Full trail of all system changes</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 border-b">
                <th className="text-left px-5 py-3 font-semibold">Action</th>
                <th className="text-left px-4 py-3 font-semibold">Entity</th>
                <th className="text-left px-4 py-3 font-semibold">Changed By</th>
                <th className="text-left px-4 py-3 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody>
              {(data?.logs ?? []).map((log) => {
                const l = log as {
                  id: string; action: string; entityType: string;
                  createdAt: string;
                  user?: { name: string; email: string };
                };
                return (
                  <tr key={l.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded">
                        {l.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{l.entityType}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {l.user?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {new Date(l.createdAt).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
              {!data?.logs?.length && (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-400">
                    No audit logs found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Page {data?.page ?? 1} of {data?.totalPages ?? 1} · {data?.total ?? 0} total records
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page >= (data?.totalPages ?? 1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}