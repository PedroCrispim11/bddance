import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, AlertCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { INTERNAL_EMAIL_DOMAIN } from '../lib/constants';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!isSupabaseConfigured) {
      setError('Configure o Supabase (.env) antes de efetuar o login.');
      return;
    }

    setLoading(true);
    const cleanUsername = username.trim().toLowerCase();
    const internalEmail = cleanUsername.includes('@')
      ? cleanUsername
      : `${cleanUsername}@${INTERNAL_EMAIL_DOMAIN}`;

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: internalEmail,
      password,
    });

    if (authError) {
      setError('Usuário ou senha inválidos. Verifique suas credenciais.');
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    setLoading(false);
    if (profile?.role === 'secretaria') {
      navigate('/secretaria');
    } else {
      navigate('/minhas-aulas');
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] overflow-x-hidden bg-[#FAF8F5] text-neutral-900 selection:bg-[#C5A059] selection:text-black">
      <header className="bg-[#0A0A0A] text-white border-b border-[#C5A059]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-[#D8B878] uppercase tracking-[0.24em] text-xs font-medium">
            Acesso Interno
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-white">
            Área Restrita
          </h1>
          <p className="mt-1.5 text-sm text-neutral-300">
            Acesso exclusivo para Professores e Secretaria
          </p>
        </div>
      </header>

      <main className="flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md bg-white rounded-md border border-[#C5A059]/45 shadow-sm p-5 sm:p-8">
          <div className="text-center mb-6">
            <h2 className="font-serif text-2xl font-normal text-neutral-900">Entrar no Sistema</h2>
            <p className="text-sm text-neutral-500 mt-1">
              Informe suas credenciais de acesso
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-md text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Usuário
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder="ex: ana.silva"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Senha
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  placeholder="ex: @ana1995"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#C5A059] hover:bg-[#d6b36c] disabled:opacity-60 text-black font-semibold py-2.5 rounded-md shadow-sm transition"
            >
              {loading ? 'Entrando...' : 'Entrar no Sistema'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
