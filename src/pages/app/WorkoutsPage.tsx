import { useEffect, useState, useCallback } from 'react';
import { Dumbbell, Plus, Trash2, Clock, Repeat, Target, ChevronDown, ChevronRight, Pencil, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/Toast';
import type { Workout, Exercise } from '@/types';
import { Spinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';

export default function WorkoutsPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [workouts, setWorkouts] = useState<(Workout & { exercises: Exercise[] })[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [exerciseModal, setExerciseModal] = useState<{ workoutId: string; workoutTitle: string } | null>(null);
  const [editWorkout, setEditWorkout] = useState<Workout | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [form, setForm] = useState({ title: '', day_label: '', notes: '' });
  const [exerciseForm, setExerciseForm] = useState({ name: '', sets: 3, reps: 12, rest_seconds: 60, notes: '' });

  const loadWorkouts = useCallback(async () => {
    if (!profile) return;

    const { data } = await supabase
      .from('workouts')
      .select('*, exercises(*)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });

    setWorkouts(data || []);
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    loadWorkouts();
  }, [loadWorkouts]);

  function openCreateModal() {
    setEditWorkout(null);
    setForm({ title: '', day_label: '', notes: '' });
    setModalOpen(true);
  }

  function openEditModal(workout: Workout) {
    setEditWorkout(workout);
    setForm({ title: workout.title, day_label: workout.day_label, notes: workout.notes });
    setModalOpen(true);
  }

  async function handleSaveWorkout(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || !form.title.trim()) return;
    setActionLoading(true);

    if (editWorkout) {
      const { error } = await supabase
        .from('workouts')
        .update({ title: form.title, day_label: form.day_label, notes: form.notes })
        .eq('id', editWorkout.id);

      if (error) {
        showToast('Erro ao atualizar treino.', 'error');
      } else {
        showToast('Treino atualizado!', 'success');
        setModalOpen(false);
        await loadWorkouts();
      }
    } else {
      const { error } = await supabase.from('workouts').insert({
        user_id: profile.id,
        title: form.title,
        day_label: form.day_label,
        notes: form.notes,
      });

      if (error) {
        showToast('Erro ao criar treino.', 'error');
      } else {
        showToast('Treino criado!', 'success');
        setModalOpen(false);
        await loadWorkouts();
      }
    }
    setActionLoading(false);
  }

  async function handleDeleteWorkout(id: string) {
    const { error } = await supabase.from('workouts').delete().eq('id', id);
    if (error) {
      showToast('Erro ao excluir treino.', 'error');
    } else {
      showToast('Treino excluído.', 'info');
      await loadWorkouts();
    }
  }

  async function handleAddExercise(e: React.FormEvent) {
    e.preventDefault();
    if (!exerciseModal || !exerciseForm.name.trim()) return;
    setActionLoading(true);

    const { error } = await supabase.from('exercises').insert({
      workout_id: exerciseModal.workoutId,
      name: exerciseForm.name,
      sets: exerciseForm.sets,
      reps: exerciseForm.reps,
      rest_seconds: exerciseForm.rest_seconds,
      notes: exerciseForm.notes,
    });

    if (error) {
      showToast('Erro ao adicionar exercício.', 'error');
    } else {
      showToast('Exercício adicionado!', 'success');
      setExerciseModal(null);
      setExerciseForm({ name: '', sets: 3, reps: 12, rest_seconds: 60, notes: '' });
      await loadWorkouts();
    }
    setActionLoading(false);
  }

  async function handleDeleteExercise(id: string) {
    const { error } = await supabase.from('exercises').delete().eq('id', id);
    if (error) {
      showToast('Erro ao excluir exercício.', 'error');
    } else {
      showToast('Exercício removido.', 'info');
      await loadWorkouts();
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-surface-500 dark:text-surface-400">
          {workouts.length} treino(s) • {workouts.reduce((acc, w) => acc + w.exercises.length, 0)} exercício(s) no total
        </p>
        <button onClick={openCreateModal} className="btn-primary">
          <Plus className="h-4 w-4" />
          Novo treino
        </button>
      </div>

      {workouts.length > 0 ? (
        <div className="space-y-4">
          {workouts.map((workout) => {
            const isExpanded = expandedId === workout.id;
            return (
              <div key={workout.id} className="card overflow-hidden">
                {/* Workout header */}
                <div
                  className="flex cursor-pointer items-center gap-4 p-5 transition-colors hover:bg-surface-50 dark:hover:bg-surface-800/50"
                  onClick={() => setExpandedId(isExpanded ? null : workout.id)}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-lg">
                    <Dumbbell className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="truncate text-base font-bold text-surface-900 dark:text-surface-100">
                      {workout.title}
                    </h3>
                    <p className="text-sm text-surface-500 dark:text-surface-400">
                      {workout.day_label && `${workout.day_label} • `}
                      {workout.exercises.length} exercício(s)
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="h-5 w-5 text-surface-400" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-surface-400" />
                  )}
                </div>

                {/* Expanded content */}
                {isExpanded && (
                  <div className="border-t border-surface-200 dark:border-surface-800 animate-fade-in">
                    {workout.notes && (
                      <div className="px-5 py-3 text-sm text-surface-600 dark:text-surface-300 bg-surface-50 dark:bg-surface-800/30">
                        {workout.notes}
                      </div>
                    )}

                    {workout.exercises.length > 0 ? (
                      <div className="divide-y divide-surface-100 dark:divide-surface-800">
                        {workout.exercises.map((ex, idx) => (
                          <div key={ex.id} className="flex items-center gap-4 p-4">
                            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-surface-100 text-sm font-bold text-surface-500 dark:bg-surface-800 dark:text-surface-400">
                              {idx + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-surface-900 dark:text-surface-100">{ex.name}</p>
                              <div className="mt-1 flex flex-wrap gap-3 text-xs text-surface-500 dark:text-surface-400">
                                <span className="flex items-center gap-1">
                                  <Repeat className="h-3.5 w-3.5" />
                                  {ex.sets} séries x {ex.reps} reps
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {ex.rest_seconds}s descanso
                                </span>
                              </div>
                              {ex.notes && (
                                <p className="mt-1 text-xs text-surface-400">{ex.notes}</p>
                              )}
                            </div>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteExercise(ex.id); }}
                              className="rounded-lg p-2 text-surface-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/30"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="px-5 py-6 text-center text-sm text-surface-400">
                        Nenhum exercício ainda. Adicione exercícios a este treino.
                      </div>
                    )}

                    <div className="flex items-center gap-2 border-t border-surface-100 p-4 dark:border-surface-800">
                      <button
                        onClick={(e) => { e.stopPropagation(); setExerciseModal({ workoutId: workout.id, workoutTitle: workout.title }); }}
                        className="btn-secondary text-sm"
                      >
                        <Plus className="h-4 w-4" />
                        Adicionar exercício
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); openEditModal(workout); }}
                        className="btn-ghost text-sm"
                      >
                        <Pencil className="h-4 w-4" />
                        Editar
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteWorkout(workout.id); }}
                        className="btn-ghost ml-auto text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
                      >
                        <Trash2 className="h-4 w-4" />
                        Excluir
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <EmptyState
            icon={<Dumbbell className="h-7 w-7" />}
            title="Nenhum treino ainda"
            description="Crie seu primeiro treino personalizado e adicione exercícios com séries, repetições e tempo de descanso."
            action={
              <button onClick={openCreateModal} className="btn-primary mt-2">
                <Plus className="h-4 w-4" />
                Criar treino
              </button>
            }
          />
        </div>
      )}

      {/* Workout modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editWorkout ? 'Editar treino' : 'Novo treino'}
      >
        <form onSubmit={handleSaveWorkout} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
              Título do treino
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ex: Treino Push - Peito e Tríceps"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
              Dia / Categoria
            </label>
            <input
              type="text"
              value={form.day_label}
              onChange={(e) => setForm({ ...form, day_label: e.target.value })}
              placeholder="Ex: Segunda-feira, Push Day, A"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
              Observações
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Ex: Foco em hipertrofia, aumentar carga a cada semana..."
              rows={3}
              className="input-field resize-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={actionLoading} className="btn-primary">
              {actionLoading ? <Spinner size="sm" /> : editWorkout ? 'Salvar' : 'Criar treino'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Exercise modal */}
      <Modal
        open={!!exerciseModal}
        onClose={() => setExerciseModal(null)}
        title="Adicionar exercício"
        size="sm"
      >
        {exerciseModal && (
          <form onSubmit={handleAddExercise} className="space-y-4">
            <p className="text-sm text-surface-500 dark:text-surface-400">
              Adicionando a: <span className="font-semibold text-surface-700 dark:text-surface-300">{exerciseModal.workoutTitle}</span>
            </p>
            <div>
              <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                Nome do exercício
              </label>
              <input
                type="text"
                required
                value={exerciseForm.name}
                onChange={(e) => setExerciseForm({ ...exerciseForm, name: e.target.value })}
                placeholder="Ex: Supino reto, Agachamento livre..."
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">Séries</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={exerciseForm.sets}
                  onChange={(e) => setExerciseForm({ ...exerciseForm, sets: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">Reps</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={exerciseForm.reps}
                  onChange={(e) => setExerciseForm({ ...exerciseForm, reps: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                  Descanso (s)
                </label>
                <input
                  type="number"
                  min={0}
                  max={600}
                  step={15}
                  value={exerciseForm.rest_seconds}
                  onChange={(e) => setExerciseForm({ ...exerciseForm, rest_seconds: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                Observações
              </label>
              <input
                type="text"
                value={exerciseForm.notes}
                onChange={(e) => setExerciseForm({ ...exerciseForm, notes: e.target.value })}
                placeholder="Ex: Falhar na última repetição"
                className="input-field"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setExerciseModal(null)} className="btn-secondary">
                Cancelar
              </button>
              <button type="submit" disabled={actionLoading} className="btn-primary">
                {actionLoading ? <Spinner size="sm" /> : 'Adicionar'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
