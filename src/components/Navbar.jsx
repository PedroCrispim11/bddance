import { Link, NavLink, useNavigate } from 'react-router-dom';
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

  const navLinkClass = ({ isActive }) =>
    `text-xs sm:text-sm font-medium tracking-wide px-3 py-2 rounded transition-colors ${
      isActive
        ? 'text-[#E5C585] border-b-2 border-[#C5A059] rounded-none'
        : 'text-neutral-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#C5A059]/30 bg-[#0A0A0A]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Marca / Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src="/logo-bddance.png"
            alt="Beth Dorça Dance"
            className="h-10 w-auto object-contain transition-transform group-hover:scale-105"
          />
          <div className="hidden sm:block">
            <span className="block font-serif text-base font-medium tracking-wider text-white leading-none">
              BETH DORÇA DANCE
            </span>
            <span className="mt-1 block text-[10px] uppercase tracking-[0.22em] text-[#C5A059]">
              Desde 1976
            </span>
          </div>
        </Link>

        {/* Navegação */}
        <nav className="flex items-center gap-1.5 sm:gap-3">
          <NavLink to="/" end className={navLinkClass}>
            Início
          </NavLink>

          <NavLink to="/grade" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#C5A059] hidden md:inline" />
              Grade de Horários
            </span>
          </NavLink>

          {session && profile ? (
            <>
              {profile.role === 'professor' && (
                <Link
                  to="/minhas-aulas"
                  className="inline-flex items-center gap-1.5 rounded border border-[#C5A059]/40 bg-[#C5A059]/10 px-3 py-2 text-xs sm:text-sm font-medium text-[#E5C585] transition hover:bg-[#C5A059]/20"
                >
                  <UserCheck className="h-4 w-4 text-[#C5A059]" />
                  <span>Minhas Aulas</span>
                </Link>
              )}

              {profile.role === 'secretaria' && (
                <Link
                  to="/secretaria"
                  className="inline-flex items-center gap-1.5 rounded bg-[#C5A059] px-3 py-2 text-xs sm:text-sm font-semibold text-black transition hover:bg-[#d6b36c]"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Secretaria</span>
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded px-2.5 py-2 text-xs sm:text-sm font-medium text-neutral-400 transition hover:text-rose-400"
                title="Sair"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="ml-1 inline-flex items-center gap-1.5 rounded bg-[#C5A059] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black shadow-sm transition hover:bg-[#d6b36c]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Área Restrita</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}