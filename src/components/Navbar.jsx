import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Building2, Calendar, Home, Lock, LogOut, Menu, MessageCircle, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Navbar({ session, profile }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = Boolean(session?.user && profile);

  const isActive = (path) => location.pathname === path;

  async function handleSignOut() {
    try {
      localStorage.removeItem('bddance_session_timestamp');
    } catch {
      // Storage may be unavailable in restricted browser contexts.
    }

    try {
      if (supabase) await supabase.auth.signOut();
    } finally {
      setMobileOpen(false);
      navigate('/login', { replace: true });
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#C5A059]/35 bg-[#0A0A0A]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Marca */}
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/logo-bddance.png"
            alt="Beth Dorça Dance"
            className="h-9 w-auto object-contain"
          />
          <div className="leading-tight">
            <span className="block font-serif text-sm font-semibold tracking-[0.14em] text-white uppercase">
              Beth Dorça Dance
            </span>
            <span className="block text-[9px] uppercase tracking-[0.26em] text-[#C5A059]">
              Desde 1976
            </span>
          </div>
        </Link>

        {/* Navegação Desktop */}
        <nav className="hidden items-center gap-7 md:flex">
          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] transition-colors ${isActive('/')
              ? 'font-semibold text-[#E5C585]'
              : 'text-neutral-300 hover:text-[#E5C585]'
              }`}
          >
            <Home className="h-3.5 w-3.5 text-[#C5A059]" />
            Início
          </Link>

          <Link
            to="/grade"
            className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] transition-colors ${isActive('/grade')
              ? 'font-semibold text-[#E5C585]'
              : 'text-neutral-300 hover:text-[#E5C585]'
              }`}
          >
            <Calendar className="h-3.5 w-3.5 text-[#C5A059]" />
            <span>Grade de Horários</span>
          </Link>

          <a
            href="/#contato"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-neutral-300 transition-colors hover:text-[#E5C585]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#C5A059]" />
            Contato
          </a>

          {isAuthenticated ? (
            <>
              {profile.role === 'professor' && (
                <Link
                  to="/minhas-aulas"
                  className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] transition-colors ${isActive('/minhas-aulas') ? 'font-semibold text-[#E5C585]' : 'text-neutral-300 hover:text-[#E5C585]'}`}
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#C5A059]" />
                  Área do Professor
                </Link>
              )}
              {profile.role === 'secretaria' && (
                <Link
                  to="/secretaria"
                  className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] transition-colors ${isActive('/secretaria') ? 'font-semibold text-[#E5C585]' : 'text-neutral-300 hover:text-[#E5C585]'}`}
                >
                  <Building2 className="h-3.5 w-3.5 text-[#C5A059]" />
                  Área da Secretaria
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded border border-[#C5A059]/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C585] transition-all hover:bg-[#C5A059] hover:text-black"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sair</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded border border-[#C5A059]/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C585] transition-all hover:bg-[#C5A059] hover:text-black"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Área Restrita</span>
            </Link>
          )}
        </nav>

        {/* Botão Mobile */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded p-2 text-neutral-300 hover:text-[#E5C585] md:hidden"
          aria-label="Abrir menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="border-t border-[#C5A059]/25 bg-[#0A0A0A] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-neutral-200 hover:text-[#E5C585]"
            >
              <Home className="h-3.5 w-3.5 text-[#C5A059]" />
              Início
            </Link>
            <Link
              to="/grade"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-neutral-200 hover:text-[#E5C585]"
            >
              <Calendar className="h-3.5 w-3.5 text-[#C5A059]" />
              Grade de Horários
            </Link>
            <a
              href="/#contato"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-neutral-200 hover:text-[#E5C585]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#C5A059]" />
              Contato
            </a>
            {isAuthenticated ? (
              <>
                {profile.role === 'professor' && (
                  <Link
                    to="/minhas-aulas"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-neutral-200 hover:text-[#E5C585]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#C5A059]" />
                    Minhas Aulas
                  </Link>
                )}
                {profile.role === 'secretaria' && (
                  <Link
                    to="/secretaria"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-neutral-200 hover:text-[#E5C585]"
                  >
                    <Building2 className="h-3.5 w-3.5 text-[#C5A059]" />
                    Secretaria
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex w-fit items-center gap-1.5 rounded border border-[#C5A059] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C585]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sair</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex w-fit items-center gap-1.5 rounded border border-[#C5A059] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C585]"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Área Restrita</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}