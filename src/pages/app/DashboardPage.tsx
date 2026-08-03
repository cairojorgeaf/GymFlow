import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Dumbbell, TrendingUp, Flame, ArrowUpRight, ArrowDownRight, Clock, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Enrollment, Workout, Measurement, GymClass } from '@/types';
import { DAYS_SHORT, DIFFICULTY_LABELS, DIFFICULTY_COLORS, formatTime } from '@/lib/constants';
import { Spinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';

export default function DashboardPage() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [enrollments, setEnrollments] = useState<(Enrollment & { classes: GymClass })[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [latestMeasurement, setLatestMeasurement] = useState<Measurement | null>(null);
  const [prevMeasurement, setPrevMeasurement] = useState<Measurement | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!profile) return;

      const [enrollmentsRes, workoutsRes, measurementsRes] = await Promise.all([
        supabase
          .from('enrollments')
          .select('*, classes(*)')
          .eq('user_id', profile.id)
          .eq('status', 'confirmed')
          .order('booked_date', { ascending: true }),
        supabase
          .from('workouts')
          .select('*')
          .eq('user_id', profile.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('measurements')
          .select('*')
          .eq('user_id', profile.id)
          .order('recorded_at', { ascending: false })
          .limit(2),
      ]);

      setEnrollments(enrollmentsRes.data || []);
      setWorkouts(workoutsRes.data || []);
      if (measurementsRes.data && measurementsRes.data.length > 0) {
        setLatestMeasurement(measurementsRes.data[0]);
        if (measurementsRes.data.length > 1) {
          setPrevMeasurement(measurementsRes.data[1]);
        }
      }
      setLoading(false);
    }

    loadData();
  }, [profile]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const today = new Date().getDay();
  const upcomingClasses = enrollments
    .filter((e) => e.classes)
    .sort((a, b) => {
      if (a.classes.day_of_week === today && b.classes.day_of_week !== today) return -1;
      if (b.classes.day_of_week === today && a.classes.day_of_week !== today) return 1;
      return a.classes.day_of_week - b.classes.day_of_week;
    })
    .slice(0, 3);

  const weightDiff = latestMeasurement && prevMeasurement
    ? Number(latestMeasurement.weight_kg) - Number(prevMeasurement.weight_kg)
    : 0;

  const stats = [
    {
      label: 'Aulas reservadas',
      value: enrollments.length,
      icon: CalendarDays,
      color: 'from-brand-400 to-brand-600',
      link: '/app/classes',
    },
    {
      label: 'Treinos ativos',
      value: workouts.length,
      icon: Dumbbell,
      color: 'from-accent-400 to-accent-600',
      link: '/app/workouts',
    },
    {
      label: 'Registros de peso',
      value: latestMeasurement ? `${latestMeasurement.weight_kg}kg` : '—',
      icon: TrendingUp,
      color: 'from-sky-400 to-sky-600',
      link: '/app/progress',
    },
    {
      label: 'Sequência',
      value: '7 dias',
      icon: Flame,
      color: 'from-orange-400 to-red-500',
      link: '/app/progress',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-950 p-6 sm:p-8">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3) 0%, transparent 40%)',
        }} />
        <div className="relative z-10">
          <p className="text-sm font-medium text-brand-200">
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h2 className="mt-1 text-2xl font-display font-extrabold text-white sm:text-3xl">
            Olá, {profile?.full_name?.split(' ')[0] || 'Atleta'}!
          </h2>
          <p className="mt-2 max-w-lg text-brand-100">
            {enrollments.length > 0
              ? `Você tem ${enrollments.length} aula(s) reservada(s). Mantenha o foco nos seus objetivos!`
              : 'Comece reservando sua primeira aula e dê o primeiro passo rumo aos seus objetivos.'}
          </p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Link
            key={i}
            to={stat.link}
            className="card group p-5 transition-all hover:shadow-md hover:-translate-y-0.5 animate-slide-up"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-start justify-between">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-display font-extrabold text-surface-900 dark:text-white">
              {stat.value}
            </p>
            <p className="text-sm text-surface-500 dark:text-surface-400">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming classes */}
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-surface-900 dark:text-surface-100">Próximas aulas</h3>
            <Link to="/app/classes" className="text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
              Ver todas
            </Link>
          </div>
          {upcomingClasses.length > 0 ? (
            <div className="space-y-3">
              {upcomingClasses.map((enrollment) => {
                const cls = enrollment.classes;
                const isToday = cls.day_of_week === today;
                return (
                  <div
                    key={enrollment.id}
                    className="flex items-center gap-4 rounded-xl border border-surface-200 p-4 transition-colors hover:bg-surface-50 dark:border-surface-800 dark:hover:bg-surface-800/50"
                  >
                    <div className={`flex h-12 w-12 flex-col items-center justify-center rounded-xl text-center ${
                      isToday ? 'bg-brand-500 text-white' : 'bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-300'
                    }`}>
                      <span className="text-[10px] font-semibold uppercase">{DAYS_SHORT[cls.day_of_week]}</span>
                      <span className="text-xs font-bold">{formatTime(cls.start_time)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-surface-900 dark:text-surface-100">{cls.name}</p>
                      <p className="text-xs text-surface-500 dark:text-surface-400">{cls.instructor} • {cls.duration_min}min</p>
                    </div>
                    <span className={`badge ${DIFFICULTY_COLORS[cls.difficulty]}`}>
                      {DIFFICULTY_LABELS[cls.difficulty]}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<CalendarDays className="h-7 w-7" />}
              title="Nenhuma aula reservada"
              description="Reserve sua primeira aula e comece sua jornada na academia."
              action={
                <Link to="/app/classes" className="btn-primary mt-2">
                  Reservar aula
                </Link>
              }
            />
          )}
        </div>

        {/* Weight tracking */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-surface-900 dark:text-surface-100">Peso atual</h3>
            <Link to="/app/progress" className="text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
              Detalhes
            </Link>
          </div>
          {latestMeasurement ? (
            <div>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-display font-extrabold text-surface-900 dark:text-white">
                  {latestMeasurement.weight_kg}
                </span>
                <span className="mb-1 text-lg text-surface-400">kg</span>
              </div>
              {prevMeasurement && weightDiff !== 0 && (
                <div className={`mt-2 flex items-center gap-1 text-sm font-semibold ${
                  weightDiff < 0 ? 'text-brand-600 dark:text-brand-400' : 'text-accent-600 dark:text-accent-400'
                }`}>
                  {weightDiff < 0 ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                  {Math.abs(weightDiff).toFixed(1)}kg desde o último registro
                </div>
              )}
              <div className="mt-4 space-y-2 border-t border-surface-200 pt-4 dark:border-surface-800">
                <div className="flex justify-between text-sm">
                  <span className="text-surface-500 dark:text-surface-400">Peito</span>
                  <span className="font-semibold text-surface-900 dark:text-surface-100">{latestMeasurement.chest_cm || '—'} cm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-surface-500 dark:text-surface-400">Cintura</span>
                  <span className="font-semibold text-surface-900 dark:text-surface-100">{latestMeasurement.waist_cm || '—'} cm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-surface-500 dark:text-surface-400">Braço</span>
                  <span className="font-semibold text-surface-900 dark:text-surface-100">{latestMeasurement.arm_cm || '—'} cm</span>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<TrendingUp className="h-7 w-7" />}
              title="Sem registros"
              description="Registre seu peso e medidas para acompanhar sua evolução."
              action={
                <Link to="/app/progress" className="btn-primary mt-2">
                  Registrar
                </Link>
              }
            />
          )}
        </div>
      </div>

      {/* Latest workouts */}
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-surface-900 dark:text-surface-100">Treinos recentes</h3>
          <Link to="/app/workouts" className="text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
            Ver todos
          </Link>
        </div>
        {workouts.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {workouts.slice(0, 3).map((workout) => (
              <Link
                key={workout.id}
                to="/app/workouts"
                className="group rounded-xl border border-surface-200 p-4 transition-all hover:border-brand-300 hover:shadow-md dark:border-surface-800 dark:hover:border-brand-700"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-400">
                    <Dumbbell className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-surface-900 dark:text-surface-100">{workout.title}</p>
                    <p className="text-xs text-surface-500 dark:text-surface-400">{workout.day_label || 'Treino'}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Dumbbell className="h-7 w-7" />}
            title="Nenhum treino criado"
            description="Crie seu primeiro treino personalizado com exercícios detalhados."
            action={
              <Link to="/app/workouts" className="btn-primary mt-2">
                Criar treino
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
