import { useEffect, useState, useCallback } from 'react';
import { CalendarDays, Clock, User, Users, Check, X, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/Toast';
import type { GymClass, Enrollment } from '@/types';
import { DAYS_OF_WEEK, DAYS_SHORT, DIFFICULTY_LABELS, DIFFICULTY_COLORS, formatTime } from '@/lib/constants';
import { Spinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';

export default function ClassesPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [enrollmentCounts, setEnrollmentCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [filterDay, setFilterDay] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const loadClasses = useCallback(async () => {
    if (!profile) return;

    const [classesRes, enrollmentsRes, countsRes] = await Promise.all([
      supabase.from('classes').select('*').order('day_of_week').order('start_time'),
      supabase.from('enrollments').select('*').eq('user_id', profile.id).eq('status', 'confirmed'),
      supabase.from('class_enrollment_counts').select('*'),
    ]);

    setClasses(classesRes.data || []);
    setEnrollments(enrollmentsRes.data || []);

    const counts: Record<string, number> = {};
    (countsRes.data || []).forEach((c: { class_id: string; confirmed_count: number }) => {
      counts[c.class_id] = Number(c.confirmed_count);
    });
    setEnrollmentCounts(counts);
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  async function handleEnroll(cls: GymClass) {
    if (!profile) return;
    setActionLoading(cls.id);

    const existingCount = enrollmentCounts[cls.id] || 0;
    if (existingCount >= cls.capacity) {
      showToast('Esta aula está lotada!', 'error');
      setActionLoading(null);
      return;
    }

    const { error } = await supabase.from('enrollments').insert({
      user_id: profile.id,
      class_id: cls.id,
      booked_date: new Date().toISOString().split('T')[0],
      status: 'confirmed',
    });

    if (error) {
      showToast('Erro ao reservar aula.', 'error');
    } else {
      showToast(`Aula "${cls.name}" reservada com sucesso!`, 'success');
      await loadClasses();
    }
    setActionLoading(null);
  }

  async function handleCancel(enrollmentId: string, className: string) {
    setActionLoading(enrollmentId);
    const { error } = await supabase
      .from('enrollments')
      .delete()
      .eq('id', enrollmentId);

    if (error) {
      showToast('Erro ao cancelar reserva.', 'error');
    } else {
      showToast(`Reserva de "${className}" cancelada.`, 'info');
      await loadClasses();
    }
    setActionLoading(null);
  }

  const filteredClasses = classes.filter((cls) => {
    const matchesSearch = cls.name.toLowerCase().includes(search.toLowerCase()) ||
      cls.instructor.toLowerCase().includes(search.toLowerCase());
    const matchesDay = filterDay === null || cls.day_of_week === filterDay;
    return matchesSearch && matchesDay;
  });

  const enrolledClassIds = new Set(enrollments.map((e) => e.class_id));
  const today = new Date().getDay();

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* My enrollments summary */}
      {enrollments.length > 0 && (
        <div className="card p-5">
          <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-surface-900 dark:text-surface-100">
            <Check className="h-5 w-5 text-brand-500" />
            Minhas aulas reservadas ({enrollments.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {enrollments.map((enrollment) => {
              const cls = classes.find((c) => c.id === enrollment.class_id);
              if (!cls) return null;
              return (
                <div
                  key={enrollment.id}
                  className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 py-2 pl-3 pr-2 dark:border-brand-800 dark:bg-brand-900/20"
                >
                  <span className="text-sm font-medium text-brand-700 dark:text-brand-300">
                    {cls.name} • {DAYS_SHORT[cls.day_of_week]} {formatTime(cls.start_time)}
                  </span>
                  <button
                    onClick={() => handleCancel(enrollment.id, cls.name)}
                    disabled={actionLoading === enrollment.id}
                    className="rounded-lg p-1 text-brand-400 hover:bg-brand-100 hover:text-red-500 dark:hover:bg-brand-800/40"
                  >
                    {actionLoading === enrollment.id ? <Spinner size="sm" /> : <X className="h-4 w-4" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            placeholder="Buscar aula ou instrutor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-11"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setFilterDay(null)}
            className={`flex-shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              filterDay === null
                ? 'bg-brand-500 text-white'
                : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-300'
            }`}
          >
            Todos
          </button>
          {DAYS_SHORT.map((day, idx) => (
            <button
              key={idx}
              onClick={() => setFilterDay(idx)}
              className={`flex-shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                filterDay === idx
                  ? 'bg-brand-500 text-white'
                  : idx === today
                    ? 'bg-brand-100 text-brand-700 hover:bg-brand-200 dark:bg-brand-900/40 dark:text-brand-300'
                    : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-300'
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </div>

      {/* Classes grid */}
      {filteredClasses.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredClasses.map((cls, i) => {
            const isEnrolled = enrolledClassIds.has(cls.id);
            const count = enrollmentCounts[cls.id] || 0;
            const isFull = count >= cls.capacity;
            const isToday = cls.day_of_week === today;

            return (
              <div
                key={cls.id}
                className="card flex flex-col p-5 animate-slide-up"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`badge ${DIFFICULTY_COLORS[cls.difficulty]}`}>
                      {DIFFICULTY_LABELS[cls.difficulty]}
                    </span>
                    {isToday && (
                      <span className="badge bg-brand-500 text-white">Hoje</span>
                    )}
                  </div>
                  {isEnrolled && (
                    <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                      <Check className="h-3 w-3" /> Reservado
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-display font-bold text-surface-900 dark:text-surface-100">
                  {cls.name}
                </h3>
                <p className="mt-1 text-sm text-surface-500 dark:text-surface-400 line-clamp-2">
                  {cls.description}
                </p>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-surface-600 dark:text-surface-300">
                    <CalendarDays className="h-4 w-4 text-surface-400" />
                    {DAYS_OF_WEEK[cls.day_of_week]}
                  </div>
                  <div className="flex items-center gap-2 text-surface-600 dark:text-surface-300">
                    <Clock className="h-4 w-4 text-surface-400" />
                    {formatTime(cls.start_time)} • {cls.duration_min} min
                  </div>
                  <div className="flex items-center gap-2 text-surface-600 dark:text-surface-300">
                    <User className="h-4 w-4 text-surface-400" />
                    {cls.instructor}
                  </div>
                  <div className="flex items-center gap-2 text-surface-600 dark:text-surface-300">
                    <Users className="h-4 w-4 text-surface-400" />
                    <span className={isFull ? 'text-red-500 font-semibold' : ''}>
                      {count}/{cls.capacity} vagas
                    </span>
                    <div className="ml-auto h-1.5 w-20 overflow-hidden rounded-full bg-surface-200 dark:bg-surface-700">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isFull ? 'bg-red-500' : count > cls.capacity * 0.7 ? 'bg-accent-500' : 'bg-brand-500'
                        }`}
                        style={{ width: `${Math.min((count / cls.capacity) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-surface-200 dark:border-surface-800">
                  {isEnrolled ? (
                    <button
                      onClick={() => {
                        const enrollment = enrollments.find((e) => e.class_id === cls.id);
                        if (enrollment) handleCancel(enrollment.id, cls.name);
                      }}
                      disabled={actionLoading === cls.id}
                      className="btn-secondary w-full"
                    >
                      {actionLoading === cls.id ? <Spinner size="sm" /> : (
                        <>Cancelar reserva</>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleEnroll(cls)}
                      disabled={isFull || actionLoading === cls.id}
                      className="btn-primary w-full disabled:opacity-40"
                    >
                      {actionLoading === cls.id ? (
                        <Spinner size="sm" />
                      ) : isFull ? (
                        'Lotado'
                      ) : (
                        <>Reservar vaga</>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<CalendarDays className="h-7 w-7" />}
          title="Nenhuma aula encontrada"
          description="Tente ajustar os filtros ou o termo de busca."
        />
      )}
    </div>
  );
}
