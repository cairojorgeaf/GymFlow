import { useEffect, useState, useCallback } from 'react';
import { Check, Star, Crown, Zap, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/Toast';
import type { Plan } from '@/types';
import { formatCurrency } from '@/lib/constants';
import { Spinner } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';

const PLAN_ICONS: Record<string, typeof Star> = {
  Starter: Sparkles,
  Pro: Zap,
  Elite: Crown,
};

const BILLING_LABELS: Record<string, string> = {
  monthly: '/mês',
  quarterly: '/trimestre',
  annual: '/ano',
};

export default function PlansPage() {
  const { profile, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const loadPlans = useCallback(async () => {
    const { data } = await supabase.from('plans').select('*').order('price');
    setPlans(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  async function handleSelectPlan(plan: Plan) {
    if (!profile) return;
    setActionLoading(plan.id);

    const { error } = await supabase
      .from('profiles')
      .update({ plan_id: plan.id })
      .eq('id', profile.id);

    if (error) {
      showToast('Erro ao selecionar plano.', 'error');
    } else {
      showToast(`Plano ${plan.name} ativado!`, 'success');
      await refreshProfile();
    }
    setActionLoading(null);
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="card">
        <EmptyState
          icon={<Star className="h-7 w-7" />}
          title="Nenhum plano disponível"
          description="Os planos ainda não foram configurados. Tente novamente mais tarde."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current plan banner */}
      {profile?.plan_id && (
        <div className="card flex items-center gap-4 border-brand-300 bg-brand-50 p-5 dark:border-brand-800 dark:bg-brand-900/20">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-white shadow-lg">
            <Check className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-brand-700 dark:text-brand-300">Seu plano atual</p>
            <p className="text-lg font-display font-extrabold text-surface-900 dark:text-white">
              {plans.find((p) => p.id === profile.plan_id)?.name || 'Plano ativo'}
            </p>
          </div>
        </div>
      )}

      {/* Plans grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan, i) => {
          const Icon = PLAN_ICONS[plan.name] || Star;
          const isCurrent = profile?.plan_id === plan.id;
          const isPopular = plan.is_popular;

          return (
            <div
              key={plan.id}
              className={`card relative flex flex-col p-6 animate-slide-up ${
                isPopular ? 'border-brand-500 shadow-xl shadow-brand-500/10 lg:scale-105' : ''
              }`}
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="badge bg-brand-500 px-4 py-1.5 text-white shadow-lg">
                    <Star className="h-3.5 w-3.5 fill-white" />
                    Mais popular
                  </span>
                </div>
              )}

              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${
                isPopular
                  ? 'bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg'
                  : 'bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-300'
              }`}>
                <Icon className="h-6 w-6" />
              </div>

              <h3 className="text-xl font-display font-extrabold text-surface-900 dark:text-white">
                {plan.name}
              </h3>
              <p className="mt-1 text-sm text-surface-500 dark:text-surface-400">
                {plan.description}
              </p>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-3xl font-display font-extrabold text-surface-900 dark:text-white">
                  {formatCurrency(plan.price)}
                </span>
                <span className="text-sm text-surface-400">
                  {BILLING_LABELS[plan.billing_cycle]}
                </span>
              </div>

              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm">
                    <div className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${
                      isPopular ? 'bg-brand-500' : 'bg-surface-100 dark:bg-surface-800'
                    }`}>
                      <Check className={`h-3 w-3 ${isPopular ? 'text-white' : 'text-surface-500 dark:text-surface-400'}`} />
                    </div>
                    <span className="text-surface-600 dark:text-surface-300">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSelectPlan(plan)}
                disabled={isCurrent || actionLoading === plan.id}
                className={`mt-6 w-full py-3 text-sm font-semibold transition-all ${
                  isCurrent
                    ? 'cursor-default bg-surface-100 text-surface-400 dark:bg-surface-800 dark:text-surface-500'
                    : isPopular
                      ? 'btn-primary'
                      : 'btn-secondary'
                }`}
              >
                {actionLoading === plan.id ? (
                  <Spinner size="sm" />
                ) : isCurrent ? (
                  <span className="flex items-center gap-2">
                    <Check className="h-4 w-4" /> Plano atual
                  </span>
                ) : (
                  'Selecionar plano'
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
