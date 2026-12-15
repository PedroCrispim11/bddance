import { Link, useNavigate } from 'react-router-dom';
import { Calendar, LogIn, LogOut, LayoutDashboard, UserCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Navbar({ session, profile }) {
  const navigate = useNavigate();

  async function handleLogout() {
    if (supabase) {
      await supabase.auth.signOut();
    }
    navigate('/');
  }

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center font-bold shadow-sm">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-slate-900 text-lg tracking-tight block leading-none">
              Beth Dorça Dance
            </span>
            <span className="text-xs text-slate-500">Grade Oficial de Horários</span>
          </div>
        </Link>

        <nav className="flex items-center gap-3">
          <Link
            to="/"
            className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-2 rounded-md"
          >
            Grade Pública
          </Link>

          {session && profile ? (
            <>
              {profile.role === 'professor' && (
                <Link
                  to="/minhas-aulas"
                  className="inline-flex items-center gap-1.5 text-sm font-medium bg-slate-100 text-slate-800 hover:bg-slate-200 px-3 py-2 rounded-lg transition"
                >
                  <UserCheck className="w-4 h-4 text-rose-600" />
                  Minhas Aulas
                </Link>
              )}

              {profile.role === 'secretaria' && (
                <Link
                  to="/secretaria"
                  className="inline-flex items-center gap-1.5 text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 px-3 py-2 rounded-lg transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Secretaria
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-rose-600 px-2.5 py-2 rounded-lg transition"
                title="Sair"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium bg-rose-600 text-white hover:bg-rose-700 px-4 py-2 rounded-lg shadow-sm transition"
            >
              <LogIn className="w-4 h-4" />
              Área Restrita
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
