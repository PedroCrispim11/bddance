import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import Navbar from './components/Navbar';
import PublicSchedule from './pages/PublicSchedule';
import Login from './pages/Login';
import TeacherDashboard from './pages/TeacherDashboard';
import SecretaryDashboard from './pages/SecretaryDashboard';
import Home from './pages/Home';

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setProfile(data || null);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0A0A] text-[#E5C585]">
        Carregando sistema...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Navbar session={session} profile={profile} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/grade" element={<PublicSchedule />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/minhas-aulas"
          element={
            session && profile ? (
              <TeacherDashboard profile={profile} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/secretaria"
          element={
            session && profile?.role === 'secretaria' ? (
              <SecretaryDashboard />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}