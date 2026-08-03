import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, AlertCircle, ArrowRight, Check } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/Toast';
import { Spinner } from '@/components/ui/Spinner';
import Logo from '@/components/ui/Logo';

export default function SignUpPage() {
  const { signUp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);

    const { error: authError } = await signUp(email, password, fullName);
    if (authError) {
      setError(authError);
      setLoading(false);
      return;
    }

    showToast('Conta criada com sucesso! Bem-vindo ao GymFlow.', 'success');
    navigate('/app');
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {/* Left panel - form */}
      <div className="flex min-h-screen items-center justify-center bg-surface-50 px-6 py-12 dark:bg-surface-950 lg:min-h-0 lg:order-1">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 lg:hidden">
            <Logo size="lg" />
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-display font-extrabold text-surface-900 dark:text-white">
              Comece sua jornada
            </h1>
            <p className="mt-2 text-surface-500 dark:text-surface-400">
              Crie sua conta e comece a treinar hoje mesmo.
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
                Nome completo
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="João Silva"
                  className="input-field pl-11"
                />
              </div>
            </div>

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
                  placeholder="Mínimo 6 caracteres"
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
                  Criar conta
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-surface-500 dark:text-surface-400">
            Já tem uma conta?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">
              Faça login
            </Link>
          </p>
        </div>
      </div>

      {/* Right panel - branding */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-surface-800 via-surface-900 to-surface-950 lg:flex lg:flex-col lg:justify-between lg:p-12 lg:order-2">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 70% 30%, rgba(21,177,120,0.4) 0%, transparent 50%), radial-gradient(circle at 30% 70%, rgba(255,122,19,0.2) 0%, transparent 40%)',
        }} />
        <div className="relative z-10">
          <Logo size="md" />
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-display font-extrabold leading-tight text-white text-balance">
            Junte-se a centenas de alunos que já transformaram seus corpos
          </h2>
          <p className="mt-4 text-lg text-surface-300">
            Comece grátis hoje e tenha acesso a todas as ferramentas para alcançar seus objetivos.
          </p>

          <div className="mt-10 space-y-3">
            {[
              'Cadastro gratuito em menos de 1 minuto',
              'Acesso imediato a todas as funcionalidades',
              'Sem cartão de crédito necessário',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-white/90 animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500">
                  <Check className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-sm text-surface-400">
          © 2025 GymFlow. Todos os direitos reservados.
        </div>
      </div>
    </div>
  );
}
