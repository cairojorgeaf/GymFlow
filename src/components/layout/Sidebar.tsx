import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, Dumbbell, TrendingUp, CreditCard, X, LogOut } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { useAuth } from '@/contexts/AuthContext';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/classes', label: 'Agendamento', icon: CalendarDays, end: false },
  { to: '/app/workouts', label: 'Treinos', icon: Dumbbell, end: false },
  { to: '/app/progress', label: 'Evolução', icon: TrendingUp, end: false },
  { to: '/app/plans', label: 'Planos', icon: CreditCard, end: false },
];

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { profile, signOut } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-surface-950/50 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-72 flex-col border-r border-surface-200 bg-white transition-transform duration-300 dark:border-surface-800 dark:bg-surface-900 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5">
          <Logo size="md" />
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                    : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900 dark:text-surface-400 dark:hover:bg-surface-800 dark:hover:text-surface-100'
                }`
              }
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User card */}
        <div className="border-t border-surface-200 p-3 dark:border-surface-800">
          <div className="flex items-center gap-3 rounded-xl px-3 py-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-bold text-white">
              {profile?.full_name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-semibold text-surface-900 dark:text-surface-100">
                {profile?.full_name || 'Aluno'}
              </p>
              <p className="truncate text-xs text-surface-400">Aluno GymFlow</p>
            </div>
            <button
              onClick={signOut}
              className="rounded-lg p-2 text-surface-400 transition-colors hover:bg-surface-100 hover:text-red-500 dark:hover:bg-surface-800"
              title="Sair"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
