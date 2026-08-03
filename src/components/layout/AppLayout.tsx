import { useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/app': { title: 'Dashboard', subtitle: 'Visão geral do seu progresso' },
  '/app/classes': { title: 'Agendamento', subtitle: 'Reserve suas aulas coletivas' },
  '/app/workouts': { title: 'Treinos', subtitle: 'Seus treinos personalizados' },
  '/app/progress': { title: 'Evolução', subtitle: 'Acompanhe seu progresso' },
  '/app/plans': { title: 'Planos', subtitle: 'Escolha o plano ideal para você' },
};

export default function AppLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const meta = PAGE_META[location.pathname] || { title: 'GymFlow', subtitle: '' };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-72">
        <TopBar
          onMenuClick={() => setSidebarOpen(true)}
          title={meta.title}
          subtitle={meta.subtitle}
        />
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
