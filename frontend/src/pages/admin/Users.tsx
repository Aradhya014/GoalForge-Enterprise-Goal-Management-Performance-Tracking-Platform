// // src/pages/admin/Users.tsx
// import { useState } from 'react';
// import { Plus, UserX } from 'lucide-react';
// import { useQuery, useMutation } from '@tanstack/react-query';
// import { apiGet, apiPost, apiPatch } from '@/lib/api';
// import { queryClient } from '@/lib/queryClient';
// import { PageLoader } from '@/components/shared/LoadingSpinner';
// import { Button } from '@/components/ui/button';
// import { Dialog } from '@/components/ui/dialog';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { Select } from '@/components/ui/select';
// import type { ApiResponse, User, Role } from '@/types';

// const ROLE_COLORS: Record<Role, string> = {
//   ADMIN: 'bg-purple-100 text-purple-700',
//   MANAGER: 'bg-blue-100 text-blue-700',
//   EMPLOYEE: 'bg-green-100 text-green-700',
// };

// export function UsersPage() {
//   const [addOpen, setAddOpen] = useState(false);
//   const [form, setForm] = useState({ name: '', email: '', role: 'EMPLOYEE' as Role, department: '', password: 'Welcome@123' });

//   const { data: usersData, isLoading } = useQuery({
//     queryKey: ['users', 'all'],
//     queryFn: () => apiGet<ApiResponse<User[]>>('/users'),
//     select: (d) => d.data,
//   });

//   const createUser = useMutation({
//     mutationFn: (data: typeof form) => apiPost('/users', data),
//     onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['users'] }); setAddOpen(false); },
//   });

//   const deactivate = useMutation({
//     mutationFn: (id: string) => apiPatch(`/users/${id}`, { isActive: false }),
//     onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
//   });

//   if (isLoading) return <PageLoader />;

//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-xl font-bold text-gray-900">User Management</h1>
//           <p className="text-sm text-gray-500">{usersData?.length ?? 0} users in the system</p>
//         </div>
//         <Button onClick={() => setAddOpen(true)} className="gap-1.5">
//           <Plus className="w-4 h-4" /> Add User
//         </Button>
//       </div>

//       {/* Users table */}
//       <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//         <div className="overflow-x-auto">
//           <table className="w-full text-sm">
//             <thead>
//               <tr className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
//                 <th className="text-left px-5 py-3 font-semibold">Name</th>
//                 <th className="text-left px-4 py-3 font-semibold">Email</th>
//                 <th className="text-left px-4 py-3 font-semibold">Role</th>
//                 <th className="text-left px-4 py-3 font-semibold">Department</th>
//                 <th className="text-left px-4 py-3 font-semibold">Status</th>
//                 <th className="text-left px-4 py-3 font-semibold">Joined</th>
//                 <th className="px-4 py-3" />
//               </tr>
//             </thead>
//             <tbody>
//               {usersData?.map((u) => (
//                 <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
//                   <td className="px-5 py-3">
//                     <div className="flex items-center gap-2">
//                       <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
//                         {u.name.charAt(0)}
//                       </div>
//                       <span className="font-medium text-gray-900">{u.name}</span>
//                     </div>
//                   </td>
//                   <td className="px-4 py-3 text-gray-600">{u.email}</td>
//                   <td className="px-4 py-3">
//                     <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ROLE_COLORS[u.role]}`}>{u.role}</span>
//                   </td>
//                   <td className="px-4 py-3 text-gray-600">{u.department ?? '—'}</td>
//                   <td className="px-4 py-3">
//                     <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${(u as User & { isActive?: boolean }).isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
//                       {(u as User & { isActive?: boolean }).isActive !== false ? 'Active' : 'Inactive'}
//                     </span>
//                   </td>
//                   <td className="px-4 py-3 text-gray-500 text-xs">
//                     {new Date((u as User & { createdAt?: string }).createdAt ?? '').toLocaleDateString()}
//                   </td>
//                   <td className="px-4 py-3">
//                     <button
//                       onClick={() => { if (confirm('Deactivate this user?')) deactivate.mutate(u.id); }}
//                       className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
//                     >
//                       <UserX className="w-3.5 h-3.5" />
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* Add user dialog */}
//       <Dialog open={addOpen} onClose={() => setAddOpen(false)} title="Add New User" className="max-w-md mx-4">
//         <div className="space-y-4">
//           <div>
//             <Label className="mb-1 block">Full Name *</Label>
//             <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ravi Kumar" />
//           </div>
//           <div>
//             <Label className="mb-1 block">Email *</Label>
//             <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ravi@company.com" />
//           </div>
//           <div className="grid grid-cols-2 gap-4">
//             <div>
//               <Label className="mb-1 block">Role</Label>
//               <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
//                 options={[{ value: 'EMPLOYEE', label: 'Employee' }, { value: 'MANAGER', label: 'Manager' }, { value: 'ADMIN', label: 'Admin' }]} />
//             </div>
//             <div>
//               <Label className="mb-1 block">Department</Label>
//               <Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="Engineering" />
//             </div>
//           </div>
//           <div>
//             <Label className="mb-1 block">Temporary Password</Label>
//             <Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
//           </div>
//           <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
//             <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
//             <Button onClick={() => createUser.mutate(form)} isLoading={createUser.isPending}>Create User</Button>
//           </div>
//         </div>
//       </Dialog>
//     </div>
//   );
// }

// src/pages/admin/Users.tsx
import { useState } from 'react';
import { Plus, UserX, Users, ChevronDown, ChevronUp } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiGet, apiPost, apiPatch } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import type { ApiResponse, Role } from '@/types';

const ROLE_COLORS: Record<Role, string> = {
  ADMIN: 'bg-purple-100 text-purple-700',
  MANAGER: 'bg-blue-100 text-blue-700',
  EMPLOYEE: 'bg-green-100 text-green-700',
};

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
  isActive: boolean;
  createdAt: string;
  managerId?: string;
  manager?: { id: string; name: string };
  _count?: { goals: number; directReports: number };
}

export function UsersPage() {
  const [addOpen, setAddOpen]           = useState(false);
  const [expandedManagers, setExpanded] = useState<Record<string, boolean>>({});
  const [formError, setFormError]       = useState('');
  const [form, setForm] = useState({
    name: '', email: '', role: 'EMPLOYEE' as Role,
    department: '', managerId: '', password: 'Welcome@123',
  });

  // ── Fetch ────────────────────────────────────────────────────────
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users', 'all'],
    queryFn: () => apiGet<ApiResponse<UserRecord[]>>('/users').then((r) => r.data),
  });

  // ── Mutations ────────────────────────────────────────────────────
  const createUser = useMutation({
    mutationFn: (data: typeof form) => apiPost('/users', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setAddOpen(false);
      setForm({ name: '', email: '', role: 'EMPLOYEE', department: '', managerId: '', password: 'Welcome@123' });
      setFormError('');
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setFormError(msg ?? 'Failed to create user. Please try again.');
    },
  });

  const deactivate = useMutation({
    mutationFn: (id: string) => apiPatch(`/users/${id}`, { isActive: false }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });

  // ── Derived data ──────────────────────────────────────────────────
  const admins   = users.filter((u) => u.role === 'ADMIN'   && u.isActive);
  const managers = users.filter((u) => u.role === 'MANAGER' && u.isActive);

  const managerOptions = managers.map((m) => ({
    value: m.id,
    label: `${m.name}${m.department ? ` (${m.department})` : ''}`,
  }));

  // Group employees by managerId
  const byManager: Record<string, UserRecord[]> = {};
  users.filter((u) => u.role === 'EMPLOYEE').forEach((emp) => {
    const key = emp.managerId ?? 'unassigned';
    if (!byManager[key]) byManager[key] = [];
    byManager[key].push(emp);
  });

  const toggle = (id: string) =>
    setExpanded((p) => ({ ...p, [id]: p[id] === false ? true : false }));

  const handleSave = () => {
    setFormError('');
    if (!form.name.trim())  return setFormError('Name is required');
    if (!form.email.trim()) return setFormError('Email is required');
    if (form.role === 'EMPLOYEE' && !form.managerId)
      return setFormError('Please select a manager for this employee');
    createUser.mutate(form);
  };

  if (isLoading) return <PageLoader />;

  const totalEmployees = users.filter((u) => u.role === 'EMPLOYEE').length;

  return (
    <div className="space-y-6">

      {/* ── Page header ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500">
            {admins.length} admin · {managers.length} manager{managers.length !== 1 ? 's' : ''} · {totalEmployees} employee{totalEmployees !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={() => { setAddOpen(true); setFormError(''); }} className="gap-1.5">
          <Plus className="w-4 h-4" /> Add User
        </Button>
      </div>

      {/* ── Admins ──────────────────────────────────────────────── */}
      {admins.length > 0 && (
        <SectionBox title="Admins" count={admins.length} accent="purple">
          <SimpleTable users={admins} onDeactivate={(id) => { if (confirm('Deactivate this admin?')) deactivate.mutate(id); }} />
        </SectionBox>
      )}

      {/* ── Managers + their teams ───────────────────────────────── */}
      <SectionBox title="Managers & Their Teams" count={managers.length} accent="blue">
        {managers.length === 0 ? (
          <p className="text-sm text-gray-400 py-6 text-center italic">
            No managers yet — add a Manager first, then you can add Employees under them.
          </p>
        ) : (
          <div className="space-y-3">
            {managers.map((mgr) => {
              const team    = byManager[mgr.id] ?? [];
              const isOpen  = expandedManagers[mgr.id] !== false; // default expanded
              return (
                <div key={mgr.id} className="border border-blue-100 rounded-xl overflow-hidden">
                  {/* Manager header row */}
                  <button
                    onClick={() => toggle(mgr.id)}
                    className="w-full flex items-center gap-3 px-5 py-4 bg-blue-50 hover:bg-blue-100 transition-colors text-left"
                  >
                    <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {mgr.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-gray-900">{mgr.name}</p>
                        <span className="text-xs bg-blue-200 text-blue-800 px-2 py-0.5 rounded-full font-semibold">MANAGER</span>
                      </div>
                      <p className="text-xs text-gray-500">{mgr.email}{mgr.department ? ` · ${mgr.department}` : ''}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-gray-600 bg-white border border-gray-200 px-2 py-1 rounded-full flex items-center gap-1">
                        <Users className="w-3 h-3" /> {team.length} member{team.length !== 1 ? 's' : ''}
                      </span>
                      {isOpen
                        ? <ChevronUp className="w-4 h-4 text-gray-400" />
                        : <ChevronDown className="w-4 h-4 text-gray-400" />}
                    </div>
                  </button>

                  {/* Team members table */}
                  {isOpen && (
                    <div className="px-5 pb-4 pt-3 bg-white">
                      {team.length === 0 ? (
                        <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-lg">
                          <p className="text-xs text-gray-400 mb-2">No team members yet</p>
                          <Button
                            size="sm" variant="outline"
                            onClick={() => {
                              setForm((f) => ({ ...f, role: 'EMPLOYEE', managerId: mgr.id }));
                              setAddOpen(true);
                            }}
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Add member to {mgr.name.split(' ')[0]}'s team
                          </Button>
                        </div>
                      ) : (
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-xs text-gray-400 border-b border-gray-100">
                              <th className="text-left py-2 font-medium pl-1">Name</th>
                              <th className="text-left py-2 font-medium">Email</th>
                              <th className="text-left py-2 font-medium">Department</th>
                              <th className="text-left py-2 font-medium">Status</th>
                              <th className="py-2" />
                            </tr>
                          </thead>
                          <tbody>
                            {team.map((emp) => (
                              <tr key={emp.id} className="border-b border-gray-50 hover:bg-gray-50">
                                <td className="py-2.5 pl-1">
                                  <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold">
                                      {emp.name.charAt(0)}
                                    </div>
                                    <span className="font-medium text-gray-900 text-sm">{emp.name}</span>
                                  </div>
                                </td>
                                <td className="py-2.5 text-xs text-gray-500">{emp.email}</td>
                                <td className="py-2.5 text-xs text-gray-500">{emp.department ?? '—'}</td>
                                <td className="py-2.5">
                                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${emp.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {emp.isActive ? 'Active' : 'Inactive'}
                                  </span>
                                </td>
                                <td className="py-2.5 text-right">
                                  <button
                                    onClick={() => { if (confirm(`Deactivate ${emp.name}?`)) deactivate.mutate(emp.id); }}
                                    className="text-red-400 hover:text-red-600 transition-colors"
                                    title="Deactivate"
                                  >
                                    <UserX className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SectionBox>

      {/* ── Unassigned employees ─────────────────────────────────── */}
      {(byManager['unassigned'] ?? []).length > 0 && (
        <SectionBox title="⚠️ Unassigned Employees" count={(byManager['unassigned'] ?? []).length} accent="orange">
          <p className="text-xs text-orange-600 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 mb-3">
            These employees have no manager assigned. They won't appear in any manager's team view.
          </p>
          <SimpleTable
            users={byManager['unassigned']}
            onDeactivate={(id) => { if (confirm('Deactivate?')) deactivate.mutate(id); }}
          />
        </SectionBox>
      )}

      {/* ── Add User Dialog ──────────────────────────────────────── */}
      <Dialog
        open={addOpen}
        onClose={() => { setAddOpen(false); setFormError(''); }}
        title="Add New User"
        description="Create a new user account. Employees must be assigned to a manager."
        className="max-w-md mx-4"
      >
        <div className="space-y-4">

          {/* Error */}
          {formError && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-700">
              ⚠️ {formError}
            </div>
          )}

          {/* Role — shown first so form adapts below */}
          <div>
            <Label className="mb-1 block">Role *</Label>
            <Select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as Role, managerId: '' })}
              options={[
                { value: 'EMPLOYEE', label: '👤 Employee' },
                { value: 'MANAGER',  label: '👔 Manager'  },
                { value: 'ADMIN',    label: '🛡️ Admin'    },
              ]}
            />
          </div>

          <div>
            <Label className="mb-1 block">Full Name *</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Ravi Kumar"
            />
          </div>

          <div>
            <Label className="mb-1 block">Email *</Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="ravi@company.com"
            />
          </div>

          <div>
            <Label className="mb-1 block">Department</Label>
            <Input
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              placeholder="e.g. Engineering, Sales, HR"
            />
          </div>

          {/* Manager dropdown — only visible when adding an Employee */}
          {form.role === 'EMPLOYEE' && (
            <div>
              <Label className="mb-1 block">
                Assign to Manager *
                <span className="text-xs text-gray-400 font-normal ml-1">(required for employees)</span>
              </Label>
              {managerOptions.length === 0 ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2.5 text-xs text-yellow-800">
                  ⚠️ <strong>No managers found.</strong> You need to create at least one Manager before adding Employees.
                  <br />
                  <span className="text-yellow-600">Change Role above to "Manager" and create one first.</span>
                </div>
              ) : (
                <Select
                  value={form.managerId}
                  onChange={(e) => setForm({ ...form, managerId: e.target.value })}
                  options={managerOptions}
                  placeholder="Select a manager..."
                />
              )}
            </div>
          )}

          <div>
            <Label className="mb-1 block">Temporary Password</Label>
            <Input
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min 6 characters"
            />
            <p className="text-xs text-gray-400 mt-1">Share this with the user. They should change it after first login.</p>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <Button variant="outline" onClick={() => { setAddOpen(false); setFormError(''); }}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              isLoading={createUser.isPending}
              disabled={form.role === 'EMPLOYEE' && managerOptions.length === 0}
            >
              Create {form.role === 'EMPLOYEE' ? 'Employee' : form.role === 'MANAGER' ? 'Manager' : 'Admin'}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

// ── Reusable section box ──────────────────────────────────────────────────────
type Accent = 'blue' | 'purple' | 'green' | 'orange';

function SectionBox({ title, count, accent, children }: {
  title: string; count: number; accent: Accent; children: React.ReactNode;
}) {
  const border  = { blue: 'border-blue-200',   purple: 'border-purple-200', green: 'border-green-200',   orange: 'border-orange-200'   }[accent];
  const heading = { blue: 'text-blue-800',      purple: 'text-purple-800',   green: 'text-green-800',      orange: 'text-orange-800'      }[accent];
  const badge   = { blue: 'bg-blue-100 text-blue-700', purple: 'bg-purple-100 text-purple-700', green: 'bg-green-100 text-green-700', orange: 'bg-orange-100 text-orange-700' }[accent];

  return (
    <div className={`bg-white rounded-xl border ${border} shadow-sm overflow-hidden`}>
      <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-2">
        <h2 className={`text-sm font-semibold ${heading}`}>{title}</h2>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${badge}`}>{count}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

// ── Simple flat user table (for admins / unassigned) ──────────────────────────
function SimpleTable({ users, onDeactivate }: { users: UserRecord[]; onDeactivate: (id: string) => void }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-xs text-gray-400 border-b border-gray-100">
          <th className="text-left py-2 font-medium">Name</th>
          <th className="text-left py-2 font-medium">Email</th>
          <th className="text-left py-2 font-medium">Department</th>
          <th className="text-left py-2 font-medium">Status</th>
          <th className="py-2" />
        </tr>
      </thead>
      <tbody>
        {users.map((u) => (
          <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
            <td className="py-2.5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-bold">
                  {u.name.charAt(0)}
                </div>
                <span className="font-medium text-gray-900">{u.name}</span>
              </div>
            </td>
            <td className="py-2.5 text-xs text-gray-500">{u.email}</td>
            <td className="py-2.5 text-xs text-gray-500">{u.department ?? '—'}</td>
            <td className="py-2.5">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {u.isActive ? 'Active' : 'Inactive'}
              </span>
            </td>
            <td className="py-2.5 text-right">
              <button onClick={() => onDeactivate(u.id)} className="text-red-400 hover:text-red-600 transition-colors" title="Deactivate">
                <UserX className="w-4 h-4" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
