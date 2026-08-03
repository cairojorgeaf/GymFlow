import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, AlertCircle, ArrowRight, Dumbbell, Calendar, TrendingUp, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/Toast';
import { Spinner } from '@/components/ui/Spinner';
import Logo from '@/components/ui/Logo';

export default function LoginPage() {
  const { signIn } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: authError } = await signIn(email, password);
    if (authError) {
      setError(authError);
      setLoading(false);
      return;
    }

    showToast('Bem-vindo de volta!', 'success');
    navigate('/app');
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {/* Left panel - branding */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.2) 0%, transparent 40%)',
        }} />
        <div className="relative z-10">
          <div className="flex items-center gap-3 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <Dumbbell className="h-5 w-5" />
            </div>
            <span className="text-2xl font-display font-extrabold tracking-tight">GymFlow</span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-display font-extrabold leading-tight text-white text-balance">
            Transforme sua gestão de academia em uma experiência completa
          </h2>
          <p className="mt-4 text-lg text-brand-100">
            Agendamento de aulas, treinos personalizados, acompanhamento de evolução e muito mais.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: Calendar, text: 'Agendamento inteligente de aulas coletivas' },
              { icon: Dumbbell, text: 'Treinos personalizados com exercícios detalhados' },
              { icon: TrendingUp, text: 'Gráficos de evolução de peso e medidas' },
              { icon: Users, text: 'Planos flexíveis para cada perfil de aluno' },
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 text-white/90 animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm">
                  <feature.icon className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-sm text-brand-200">
          © 2025 GymFlow. Todos os direitos reservados.
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex min-h-screen items-center justify-center bg-surface-50 px-6 py-12 dark:bg-surface-950 lg:min-h-0">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 lg:hidden">
            <Logo size="lg" />
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-display font-extrabold text-surface-900 dark:text-white">
              Bem-vindo de volta
            </h1>
            <p className="mt-2 text-surface-500 dark:text-surface-400">
              Entre na sua conta para continuar seu progresso.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-900/30 dark:text-red-400">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                E-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="input-field pl-11"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-surface-700 dark:text-surface-300">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-11"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base"
            >
              {loading ? <Spinner size="sm" /> : (
                <>
                  Entrar
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-surface-500 dark:text-surface-400">
            Não tem uma conta?{' '}
            <Link to="/signup" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">
              Cadastre-se grátis
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
