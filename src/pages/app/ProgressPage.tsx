import { useEffect, useState, useCallback } from 'react';
import { TrendingUp, Plus, Trash2, Weight, Ruler, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Radar } from 'react-chartjs-2';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/Toast';
import type { Measurement } from '@/types';
import { formatDate, formatDateShort } from '@/lib/constants';
import { Spinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import { useTheme } from '@/contexts/ThemeContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function ProgressPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const { theme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    weight_kg: '',
    chest_cm: '',
    waist_cm: '',
    hip_cm: '',
    arm_cm: '',
    thigh_cm: '',
    recorded_at: todayStr,
  });

  const loadMeasurements = useCallback(async () => {
    if (!profile) return;

    const { data } = await supabase
      .from('measurements')
      .select('*')
      .eq('user_id', profile.id)
      .order('recorded_at', { ascending: true });

    setMeasurements(data || []);
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    loadMeasurements();
  }, [loadMeasurements]);

  async function handleAddMeasurement(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setActionLoading(true);

    const payload = {
      user_id: profile.id,
      weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
      chest_cm: form.chest_cm ? Number(form.chest_cm) : null,
      waist_cm: form.waist_cm ? Number(form.waist_cm) : null,
      hip_cm: form.hip_cm ? Number(form.hip_cm) : null,
      arm_cm: form.arm_cm ? Number(form.arm_cm) : null,
      thigh_cm: form.thigh_cm ? Number(form.thigh_cm) : null,
      recorded_at: form.recorded_at,
    };

    const { error } = await supabase.from('measurements').insert(payload);

    if (error) {
      showToast('Erro ao registrar medição.', 'error');
    } else {
      showToast('Medição registrada!', 'success');
      setModalOpen(false);
      setForm({ weight_kg: '', chest_cm: '', waist_cm: '', hip_cm: '', arm_cm: '', thigh_cm: '', recorded_at: todayStr });
      await loadMeasurements();
    }
    setActionLoading(false);
  }

  async function handleDeleteMeasurement(id: string) {
    const { error } = await supabase.from('measurements').delete().eq('id', id);
    if (error) {
      showToast('Erro ao excluir registro.', 'error');
    } else {
      showToast('Registro excluído.', 'info');
      await loadMeasurements();
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const hasData = measurements.length > 0;
  const latest = measurements[measurements.length - 1];
  const first = measurements[0];
  const weightDiff = hasData && latest?.weight_kg && first?.weight_kg
    ? Number(latest.weight_kg) - Number(first.weight_kg)
    : 0;

  const isDark = theme === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  const labels = measurements.map((m) => formatDateShort(m.recorded_at));

  const weightData = {
    labels,
    datasets: [
      {
        label: 'Peso (kg)',
        data: measurements.map((m) => m.weight_kg),
        borderColor: '#15b178',
        backgroundColor: 'rgba(21,177,120,0.1)',
        fill: true,
        tension: 0.3,
        pointBackgroundColor: '#15b178',
        pointBorderColor: isDark ? '#1f2531' : '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  const measurementsData = {
    labels,
    datasets: [
      {
        label: 'Peito',
        data: measurements.map((m) => m.chest_cm),
        borderColor: '#3ecd8c',
        backgroundColor: 'rgba(62,205,140,0.05)',
        tension: 0.3,
        pointRadius: 3,
      },
      {
        label: 'Cintura',
        data: measurements.map((m) => m.waist_cm),
        borderColor: '#ff7a13',
        backgroundColor: 'rgba(255,122,19,0.05)',
        tension: 0.3,
        pointRadius: 3,
      },
      {
        label: 'Quadril',
        data: measurements.map((m) => m.hip_cm),
        borderColor: '#0ea5e9',
        backgroundColor: 'rgba(14,165,233,0.05)',
        tension: 0.3,
        pointRadius: 3,
      },
      {
        label: 'Braço',
        data: measurements.map((m) => m.arm_cm),
        borderColor: '#a855f7',
        backgroundColor: 'rgba(168,85,247,0.05)',
        tension: 0.3,
        pointRadius: 3,
      },
      {
        label: 'Coxa',
        data: measurements.map((m) => m.thigh_cm),
        borderColor: '#f43f5e',
        backgroundColor: 'rgba(244,63,94,0.05)',
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  };

  // Radar chart for latest measurements
  const radarData = latest ? {
    labels: ['Peito', 'Cintura', 'Quadril', 'Braço', 'Coxa'],
    datasets: [
      {
        label: 'Primeiro registro',
        data: [first?.chest_cm, first?.waist_cm, first?.hip_cm, first?.arm_cm, first?.thigh_cm],
        borderColor: '#ff7a13',
        backgroundColor: 'rgba(255,122,19,0.1)',
        pointRadius: 3,
      },
      {
        label: 'Registro atual',
        data: [latest?.chest_cm, latest?.waist_cm, latest?.hip_cm, latest?.arm_cm, latest?.thigh_cm],
        borderColor: '#15b178',
        backgroundColor: 'rgba(21,177,120,0.15)',
        pointRadius: 4,
      },
    ],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: textColor, font: { size: 12, family: 'Plus Jakarta Sans' } },
      },
    },
    scales: {
      x: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
      },
    },
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: textColor, font: { size: 12, family: 'Plus Jakarta Sans' } },
      },
    },
    scales: {
      r: {
        grid: { color: gridColor },
        angleLines: { color: gridColor },
        pointLabels: { color: textColor, font: { size: 12, family: 'Plus Jakarta Sans' } },
        ticks: { color: textColor, backdropColor: 'transparent' },
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Header action */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-surface-500 dark:text-surface-400">
          {hasData ? `${measurements.length} registro(s) de evolução` : 'Comece a registrar seu progresso'}
        </p>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Nova medição
        </button>
      </div>

      {!hasData ? (
        <div className="card">
          <EmptyState
            icon={<TrendingUp className="h-7 w-7" />}
            title="Sem registros de evolução"
            description="Registre seu peso e medidas corporais periodicamente para acompanhar sua evolução com gráficos detalhados."
            action={
              <button onClick={() => setModalOpen(true)} className="btn-primary mt-2">
                <Plus className="h-4 w-4" />
                Registrar primeira medição
              </button>
            }
          />
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-400">
                  <Weight className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-surface-500 dark:text-surface-400">Peso atual</p>
                  <p className="text-xl font-display font-extrabold text-surface-900 dark:text-white">
                    {latest?.weight_kg || '—'}<span className="text-sm text-surface-400">kg</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-100 text-accent-600 dark:bg-accent-900/40 dark:text-accent-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-surface-500 dark:text-surface-400">Variação</p>
                  <p className={`text-xl font-display font-extrabold flex items-center gap-1 ${
                    weightDiff < 0 ? 'text-brand-600 dark:text-brand-400' : weightDiff > 0 ? 'text-accent-600 dark:text-accent-400' : 'text-surface-900 dark:text-white'
                  }`}>
                    {weightDiff !== 0 && (weightDiff < 0 ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />)}
                    {weightDiff > 0 ? '+' : ''}{weightDiff.toFixed(1)}kg
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400">
                  <Ruler className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-surface-500 dark:text-surface-400">Cintura</p>
                  <p className="text-xl font-display font-extrabold text-surface-900 dark:text-white">
                    {latest?.waist_cm || '—'}<span className="text-sm text-surface-400">cm</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400">
                  <Ruler className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-surface-500 dark:text-surface-400">Braço</p>
                  <p className="text-xl font-display font-extrabold text-surface-900 dark:text-white">
                    {latest?.arm_cm || '—'}<span className="text-sm text-surface-400">cm</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Weight chart */}
          <div className="card p-5">
            <h3 className="mb-4 text-base font-bold text-surface-900 dark:text-surface-100">
              Evolução de peso
            </h3>
            <div className="h-72">
              <Line data={weightData} options={chartOptions} />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Measurements chart */}
            <div className="card p-5">
              <h3 className="mb-4 text-base font-bold text-surface-900 dark:text-surface-100">
                Evolução de medidas
              </h3>
              <div className="h-72">
                <Line data={measurementsData} options={chartOptions} />
              </div>
            </div>

            {/* Radar chart */}
            {radarData && (
              <div className="card p-5">
                <h3 className="mb-4 text-base font-bold text-surface-900 dark:text-surface-100">
                  Comparação: início vs atual
                </h3>
                <div className="h-72">
                  <Radar data={radarData} options={radarOptions} />
                </div>
              </div>
            )}
          </div>

          {/* History table */}
          <div className="card overflow-hidden">
            <div className="border-b border-surface-200 p-5 dark:border-surface-800">
              <h3 className="text-base font-bold text-surface-900 dark:text-surface-100">Histórico completo</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-200 bg-surface-50 text-left text-xs uppercase text-surface-500 dark:border-surface-800 dark:bg-surface-800/50 dark:text-surface-400">
                    <th className="px-5 py-3 font-semibold">Data</th>
                    <th className="px-5 py-3 font-semibold">Peso</th>
                    <th className="px-5 py-3 font-semibold">Peito</th>
                    <th className="px-5 py-3 font-semibold">Cintura</th>
                    <th className="px-5 py-3 font-semibold">Quadril</th>
                    <th className="px-5 py-3 font-semibold">Braço</th>
                    <th className="px-5 py-3 font-semibold">Coxa</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                  {[...measurements].reverse().map((m) => (
                    <tr key={m.id} className="transition-colors hover:bg-surface-50 dark:hover:bg-surface-800/50">
                      <td className="px-5 py-3 font-medium text-surface-900 dark:text-surface-100">{formatDate(m.recorded_at)}</td>
                      <td className="px-5 py-3 text-surface-600 dark:text-surface-300">{m.weight_kg || '—'}</td>
                      <td className="px-5 py-3 text-surface-600 dark:text-surface-300">{m.chest_cm || '—'}</td>
                      <td className="px-5 py-3 text-surface-600 dark:text-surface-300">{m.waist_cm || '—'}</td>
                      <td className="px-5 py-3 text-surface-600 dark:text-surface-300">{m.hip_cm || '—'}</td>
                      <td className="px-5 py-3 text-surface-600 dark:text-surface-300">{m.arm_cm || '—'}</td>
                      <td className="px-5 py-3 text-surface-600 dark:text-surface-300">{m.thigh_cm || '—'}</td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleDeleteMeasurement(m.id)}
                          className="rounded-lg p-1.5 text-surface-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Measurement modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nova medição"
        size="lg"
      >
        <form onSubmit={handleAddMeasurement} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
              Data
            </label>
            <input
              type="date"
              required
              value={form.recorded_at}
              onChange={(e) => setForm({ ...form, recorded_at: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                Peso (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={form.weight_kg}
                onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                placeholder="75.5"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                Peito (cm)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={form.chest_cm}
                onChange={(e) => setForm({ ...form, chest_cm: e.target.value })}
                placeholder="102"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                Cintura (cm)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={form.waist_cm}
                onChange={(e) => setForm({ ...form, waist_cm: e.target.value })}
                placeholder="85"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                Quadril (cm)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={form.hip_cm}
                onChange={(e) => setForm({ ...form, hip_cm: e.target.value })}
                placeholder="98"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                Braço (cm)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={form.arm_cm}
                onChange={(e) => setForm({ ...form, arm_cm: e.target.value })}
                placeholder="38"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                Coxa (cm)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={form.thigh_cm}
                onChange={(e) => setForm({ ...form, thigh_cm: e.target.value })}
                placeholder="58"
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={actionLoading} className="btn-primary">
              {actionLoading ? <Spinner size="sm" /> : 'Salvar medição'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
