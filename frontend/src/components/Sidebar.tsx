// src/components/Sidebar.tsx
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Target, ClipboardCheck, Users,
  BarChart3, FileText, ShieldCheck, ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import type { Role } from '@/types';

interface NavItem {
  label: string;
  to: string;
  icon: React.ElementType;
}

const NAV: Record<Role, NavItem[]> = {
  EMPLOYEE: [
    { label: 'Dashboard', to: '/employee/dashboard', icon: LayoutDashboard },
    { label: 'My Goals', to: '/employee/goal-sheet', icon: Target },
    { label: 'Check-ins', to: '/employee/check-in', icon: ClipboardCheck },
  ],
  MANAGER: [
    { label: 'Dashboard', to: '/manager/dashboard', icon: LayoutDashboard },
    { label: 'Team Goals', to: '/manager/team-goals', icon: Target },
    { label: 'Check-ins', to: '/manager/check-ins', icon: ClipboardCheck },
    // Managers can also view their own employee view
    { label: 'My Goals', to: '/employee/goal-sheet', icon: FileText },
  ],
  ADMIN: [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    { label: 'Users', to: '/admin/users', icon: Users },
    { label: 'Audit Log', to: '/admin/audit-log', icon: ShieldCheck },
    // Admin can also view manager & employee views
    { label: 'Team Goals', to: '/manager/team-goals', icon: Target },
    { label: 'Check-ins', to: '/manager/check-ins', icon: ClipboardCheck },
  ],
};

export function Sidebar() {
  const { user } = useAuthStore();
  const role = user?.role ?? 'EMPLOYEE';
  const navItems = NAV[role];

  return (
    <aside className="w-60 bg-white border-r border-gray-200 flex flex-col shadow-sm">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center mr-3">
          <Target className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900 leading-none">AtomQuest</p>
          <p className="text-xs text-gray-500 mt-0.5">Goal Portal</p>
        </div>
      </div>

      {/* Role badge */}
      <div className="px-4 py-3 border-b border-gray-100">
        <span className={cn(
          'text-xs font-semibold px-2 py-1 rounded-full',
          role === 'ADMIN' ? 'bg-purple-100 text-purple-700'
            : role === 'MANAGER' ? 'bg-blue-100 text-blue-700'
            : 'bg-green-100 text-green-700',
        )}>
          {role}
        </span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group',
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={cn('w-4 h-4 flex-shrink-0', isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600')} />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight className="w-3 h-3 text-blue-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-sm font-semibold">
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-900 truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.department}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
