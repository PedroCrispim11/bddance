import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import Navbar from './components/Navbar';
import PublicSchedule from './pages/PublicSchedule';
import Login from './pages/Login';
import TeacherDashboard from './pages/TeacherDashboard';
import SecretaryDashboard from './pages/SecretaryDashboard';
import Home from './pages/Home';

const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 horas até exigir novo login
const SESSION_STORAGE_KEY = 'bddance_session_timestamp';

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  const profileRef = useRef(null);
  const activeUserIdRef = useRef(null);
  const fetchingUserIdRef = useRef(null);

  function setSafeProfile(nextProfile) {
    profileRef.current = nextProfile;
    setProfile(nextProfile);
  }

  function clearSessionTimestamp() {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignora erro caso localStorage esteja indisponível
    }
  }

  function readSessionTimestamp(userId) {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.userId !== userId || typeof parsed?.timestamp !== 'number') {
        return null;
      }
      return parsed.timestamp;
    } catch {
      return null;
    }
  }

  function writeSessionTimestamp(userId) {
    try {
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ userId, timestamp: Date.now() })
      );
    } catch {
      // Ignora erro caso localStorage esteja indisponível
    }
  }

  async function loadProfile(userId, { force = false } = {}) {
    if (!userId || !supabase) {
      setSafeProfile(null);
      setProfileLoading(false);
      return;
    }

    if (!force && profileRef.current?.id === userId) {
      setProfileLoading(false);
      return;
    }

    if (fetchingUserIdRef.current === userId) return;
    fetchingUserIdRef.current = userId;
    setProfileLoading(true);

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (activeUserIdRef.current !== userId) return;

      if (!error && data) {
        setSafeProfile(data);
      } else if (error?.code === 'PGRST116') {
        setSafeProfile(null);
      }
      // Em erro de rede transitório, mantém perfil anterior se for o mesmo usuário
    } finally {
      if (fetchingUserIdRef.current === userId) {
        fetchingUserIdRef.current = null;
      }
      if (activeUserIdRef.current === userId) {
        setProfileLoading(false);
      }
    }
  }

  function handleAuthChange(event, nextSession) {
    if (event === 'SIGNED_OUT') {
      activeUserIdRef.current = null;
      fetchingUserIdRef.current = null;
      setSession(null);
      setSafeProfile(null);
      setProfileLoading(false);
      setAuthLoading(false);
      clearSessionTimestamp();
      return;
    }

    const currentUser = nextSession?.user ?? null;

    if (!currentUser) {
      if (event === 'INITIAL_SESSION') {
        activeUserIdRef.current = null;
        setSession(null);
        setSafeProfile(null);
        setProfileLoading(false);
      }
      setAuthLoading(false);
      return;
    }

    const userId = currentUser.id;
    const savedTimestamp = readSessionTimestamp(userId);
    const isExpired =
      event !== 'SIGNED_IN' &&
      savedTimestamp !== null &&
      Date.now() - savedTimestamp > SESSION_MAX_AGE_MS;

    if (isExpired) {
      activeUserIdRef.current = null;
      fetchingUserIdRef.current = null;
      setSession(null);
      setSafeProfile(null);
      setProfileLoading(false);
      setAuthLoading(false);
      clearSessionTimestamp();
      void supabase.auth.signOut();
      return;
    }

    if (event === 'SIGNED_IN' || savedTimestamp === null) {
      writeSessionTimestamp(userId);
    }

    const isDifferentUser = activeUserIdRef.current !== userId;
    activeUserIdRef.current = userId;
    setSession(nextSession);

    if (isDifferentUser) {
      setSafeProfile(null);
      setProfileLoading(true);
    }

    void loadProfile(userId, { force: isDifferentUser });
    setAuthLoading(false);
  }

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return;
      handleAuthChange(event, nextSession);
    });

    supabase.auth
      .getSession()
      .then(({ data: { session: initialSession } }) => {
        if (!isMounted) return;
        if (initialSession?.user) {
          handleAuthChange('INITIAL_SESSION', initialSession);
        } else {
          setAuthLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setAuthLoading(false);
      });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0A0A] text-[#E5C585]">
        Carregando sistema...
      </div>
    );
  }

  const isCheckingProfile = Boolean(session?.user) && profileLoading && !profile;

  return (
    <BrowserRouter>
      <Navbar session={session} profile={profile} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/grade" element={<PublicSchedule />} />
        <Route
          path="/login"
          element={
            session && profile ? (
              <Navigate
                to={profile.role === 'secretaria' ? '/secretaria' : '/minhas-aulas'}
                replace
              />
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/minhas-aulas"
          element={
            !session ? (
              <Navigate to="/login" replace />
            ) : isCheckingProfile ? (
              <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#FAF8F5] text-[#9A7630]">
                Carregando perfil...
              </div>
            ) : profile ? (
              <TeacherDashboard profile={profile} />
            ) : (
              <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#FAF8F5] text-neutral-700">
                Não foi possível carregar seu perfil. Tente atualizar a página.
              </div>
            )
          }
        />
        <Route
          path="/secretaria"
          element={
            !session ? (
              <Navigate to="/login" replace />
            ) : isCheckingProfile ? (
              <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#FAF8F5] text-[#9A7630]">
                Carregando perfil...
              </div>
            ) : profile?.role === 'secretaria' ? (
              <SecretaryDashboard />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}