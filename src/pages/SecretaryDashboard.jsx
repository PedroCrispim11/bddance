import { useEffect, useState } from 'react';
import {
  Users,
  Calendar,
  Palette,
  Plus,
  Pencil,
  Trash2,
  Filter,
  KeyRound,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  DAYS_OF_WEEK,
  VALID_SLOTS,
  LEVELS,
  generateCredentials,
} from '../lib/constants';

export default function SecretaryDashboard() {
  const [activeTab, setActiveTab] = useState('schedules'); // schedules | teachers | modalities

  const [schedules, setSchedules] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [modalities, setModalities] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Filtros Dashboard Geral (US06)
  const [filterTeacher, setFilterTeacher] = useState('ALL');
  const [filterModality, setFilterModality] = useState('ALL');
  const [filterDay, setFilterDay] = useState('ALL');

  // Form Turma/Horário Secretaria (US04, US05)
  const [editingSchedId, setEditingSchedId] = useState(null);
  const [schedTeacherId, setSchedTeacherId] = useState('');
  const [schedModalityId, setSchedModalityId] = useState('');
  const [schedDay, setSchedDay] = useState(1);
  const [schedHour, setSchedHour] = useState(18);
  const [schedLevel, setSchedLevel] = useState('Iniciante');

  // Form Professor (US11)
  const [profFullName, setProfFullName] = useState('');
  const [profBirthYear, setProfBirthYear] = useState(1995);
  const [profRole, setProfRole] = useState('professor');
  const [createdCreds, setCreatedCreds] = useState(null);

  // Form Modalidade (US12)
  const [editingModId, setEditingModId] = useState(null);
  const [modName, setModName] = useState('');
  const [modColor, setModColor] = useState('#E11D48');
  const [modDescription, setModDescription] = useState('');
  const [modActive, setModActive] = useState(true);
  const [teacherModalities, setTeacherModalities] = useState([]);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    const [{ data: profs }, { data: mods }, { data: scheds }, { data: tMods }] = await Promise.all([
      supabase.from('profiles').select('*').order('full_name'),
      supabase.from('modalities').select('*').order('name'),
      supabase
        .from('schedules')
        .select('*, profiles(id, full_name), modalities(id, name, color_hex)')
        .order('day_of_week')
        .order('start_hour'),
      supabase.from('teacher_modalities').select('*'),
    ]);

    if (profs) {
      setTeachers(profs);
      if (profs.length > 0 && !schedTeacherId) setSchedTeacherId(profs[0].id);
    }
    if (mods) {
      setModalities(mods);
      const firstActive = mods.find((m) => m.active);
      if (firstActive && !schedModalityId) setSchedModalityId(firstActive.id);
    }
    if (scheds) setSchedules(scheds);
    if (tMods) setTeacherModalities(tMods);
  }

  async function toggleTeacherModality(teacherId, modalityId) {
    setFeedback({ type: '', text: '' });
    const existing = teacherModalities.find(
      (tm) => tm.teacher_id === teacherId && tm.modality_id === modalityId
    );

    if (existing) {
      const { error } = await supabase
        .from('teacher_modalities')
        .delete()
        .eq('id', existing.id);
      if (error) {
        setFeedback({ type: 'error', text: `Erro ao remover modalidade: ${error.message}` });
        return;
      }
      setTeacherModalities((prev) => prev.filter((tm) => tm.id !== existing.id));
      setFeedback({ type: 'success', text: 'Modalidade removida do professor.' });
    } else {
      const { data, error } = await supabase
        .from('teacher_modalities')
        .insert({ teacher_id: teacherId, modality_id: modalityId })
        .select()
        .single();
      if (error) {
        setFeedback({ type: 'error', text: `Erro ao atribuir modalidade: ${error.message}` });
        return;
      }
      if (data) setTeacherModalities((prev) => [...prev, data]);
      setFeedback({ type: 'success', text: 'Modalidade atribuída ao professor.' });
    }
  }

  // --- US04 & US05: Salvar/Editar Turma ---
  async function handleSaveSchedule(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    const payload = {
      teacher_id: schedTeacherId,
      modality_id: schedModalityId,
      day_of_week: Number(schedDay),
      start_hour: Number(schedHour),
      level: schedLevel,
    };

    const query = editingSchedId
      ? supabase.from('schedules').update(payload).eq('id', editingSchedId)
      : supabase.from('schedules').insert(payload);

    const { error } = await query;

    if (error) {
      setFeedback({
        type: 'error',
        text:
          error.code === '23505'
            ? 'Este professor já possui uma aula neste dia e horário.'
            : error.message,
      });
      return;
    }

    setFeedback({
      type: 'success',
      text: editingSchedId ? 'Turma atualizada!' : 'Turma cadastrada com sucesso!',
    });
    setEditingSchedId(null);
    loadAll();
  }

  function startEditSchedule(s) {
    setEditingSchedId(s.id);
    setSchedTeacherId(s.teacher_id);
    setSchedModalityId(s.modality_id);
    setSchedDay(s.day_of_week);
    setSchedHour(s.start_hour);
    setSchedLevel(s.level);
  }

  async function handleDeleteSchedule(id) {
    if (!window.confirm('Excluir esta turma da grade?')) return;
    await supabase.from('schedules').delete().eq('id', id);
    loadAll();
  }

  // --- US11: Cadastrar Professor (nome.sobrenome + @nomeano) ---
  async function handleCreateTeacher(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setCreatedCreds(null);

    const creds = generateCredentials(profFullName, profBirthYear);

    // Cliente isolado sem persistência de sessão para não deslogar a secretaria atual
    const tempClient = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY,
      { auth: { persistSession: false } }
    );

    const { data: authData, error: signUpError } = await tempClient.auth.signUp({
      email: creds.internalEmail,
      password: creds.defaultPassword,
    });

    if (signUpError || !authData.user) {
      setFeedback({
        type: 'error',
        text: signUpError?.message || 'Erro ao criar login do professor.',
      });
      return;
    }

    const { error: profileError } = await supabase.from('profiles').insert({
      id: authData.user.id,
      username: creds.username,
      full_name: profFullName.trim(),
      birth_year: Number(profBirthYear),
      role: profRole,
    });

    if (profileError) {
      setFeedback({ type: 'error', text: profileError.message });
      return;
    }

    setCreatedCreds(creds);
    setProfFullName('');
    setFeedback({ type: 'success', text: 'Usuário cadastrado com sucesso!' });
    loadAll();
  }

  // --- US12: Cadastrar / Editar Modalidades ---
  async function handleSaveModality(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    const payload = {
      name: modName.trim(),
      color_hex: modColor,
      description: modDescription.trim(),
      active: modActive,
    };

    const query = editingModId
      ? supabase.from('modalities').update(payload).eq('id', editingModId)
      : supabase.from('modalities').insert(payload);

    const { error } = await query;

    if (error) {
      setFeedback({ type: 'error', text: error.message });
      return;
    }

    setFeedback({
      type: 'success',
      text: editingModId ? 'Modalidade atualizada!' : 'Modalidade adicionada!',
    });
    setEditingModId(null);
    setModName('');
    setModDescription('');
    setModColor('#E11D48');
    setModActive(true);
    loadAll();
  }

  function startEditModality(m) {
    setEditingModId(m.id);
    setModName(m.name);
    setModColor(m.color_hex);
    setModDescription(m.description || '');
    setModActive(m.active);
  }

  const filteredSchedules = schedules.filter((s) => {
    if (filterTeacher !== 'ALL' && s.teacher_id !== filterTeacher) return false;
    if (filterModality !== 'ALL' && s.modality_id !== filterModality) return false;
    if (filterDay !== 'ALL' && s.day_of_week !== Number(filterDay)) return false;
    return true;
  });

  const morningCount = schedules.filter((s) => s.start_hour < 12).length;
  const nightCount = schedules.filter((s) => s.start_hour >= 17).length;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-neutral-900 selection:bg-[#C5A059] selection:text-black">
      <header className="bg-[#0A0A0A] text-white border-b border-[#C5A059]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[#D8B878] uppercase tracking-[0.24em] text-xs font-medium">
              Administração • Beth Dorça Dance
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-white">
              Painel da Secretaria
            </h1>
            <p className="mt-1.5 text-sm text-neutral-300">
              Gestão completa de turmas, horários, professores e modalidades
            </p>
          </div>

          {/* Navegação de Abas */}
          <div className="inline-flex bg-[#161616] p-1 rounded-md border border-[#C5A059]/40">
            <button
              onClick={() => setActiveTab('schedules')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium transition ${
                activeTab === 'schedules'
                  ? 'bg-[#C5A059] text-black font-semibold'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Turmas & Horários
            </button>

            <button
              onClick={() => setActiveTab('modalities')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium transition ${
                activeTab === 'modalities'
                  ? 'bg-[#C5A059] text-black font-semibold'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Palette className="w-4 h-4" />
              Modalidades
            </button>

            <button
              onClick={() => setActiveTab('teachers')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium transition ${
                activeTab === 'teachers'
                  ? 'bg-[#C5A059] text-black font-semibold'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              Professores
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPIs Rápidos (US06) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-md border border-[#C5A059]/45 shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9A7630]">
              Total de Turmas Ativas
            </span>
            <p className="font-serif text-2xl font-normal text-neutral-900 mt-1">{schedules.length}</p>
          </div>
          <div className="bg-white p-4 rounded-md border border-[#C5A059]/45 shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9A7630]">
              Turno Manhã (09h–12h)
            </span>
            <p className="font-serif text-2xl font-normal text-[#9A7630] mt-1">{morningCount} aulas</p>
          </div>
          <div className="bg-white p-4 rounded-md border border-[#C5A059]/45 shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9A7630]">
              Turno Noite (17h–21h)
            </span>
            <p className="font-serif text-2xl font-normal text-neutral-900 mt-1">{nightCount} aulas</p>
          </div>
        </div>

        {feedback.text && (
          <div
            className={`mb-6 px-4 py-3 rounded-md text-sm flex items-center gap-2 border ${
              feedback.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* ==================== ABA 1: TURMAS E HORÁRIOS (US04, US05, US06) ==================== */}
        {activeTab === 'schedules' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <section className="bg-white p-6 rounded-md border border-[#C5A059]/45 shadow-sm h-fit">
              <h2 className="font-serif font-normal text-neutral-900 text-xl mb-4">
                {editingSchedId ? 'Editar Turma / Horário' : 'Cadastrar Nova Turma'}
              </h2>

              <form onSubmit={handleSaveSchedule} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Professor
                  </label>
                  <select
                    value={schedTeacherId}
                    onChange={(e) => setSchedTeacherId(e.target.value)}
                    required
                    className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name} ({t.username})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Modalidade
                  </label>
                  <select
                    value={schedModalityId}
                    onChange={(e) => setSchedModalityId(e.target.value)}
                    required
                    className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  >
                    {modalities
                      .filter((m) => m.active || m.id === schedModalityId)
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Dia
                    </label>
                    <select
                      value={schedDay}
                      onChange={(e) => setSchedDay(Number(e.target.value))}
                      className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                    >
                      {DAYS_OF_WEEK.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Horário
                    </label>
                    <select
                      value={schedHour}
                      onChange={(e) => setSchedHour(Number(e.target.value))}
                      className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                    >
                      {VALID_SLOTS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Nível
                  </label>
                  <select
                    value={schedLevel}
                    onChange={(e) => setSchedLevel(e.target.value)}
                    className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-[#C5A059] hover:bg-[#d6b36c] text-black font-semibold py-2.5 rounded-md text-sm transition"
                  >
                    {editingSchedId ? 'Salvar Alterações' : 'Cadastrar Turma'}
                  </button>
                  {editingSchedId && (
                    <button
                      type="button"
                      onClick={() => setEditingSchedId(null)}
                      className="px-3 py-2.5 border border-neutral-300 hover:border-[#C5A059] rounded-md text-sm bg-white transition"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="lg:col-span-2 bg-white p-6 rounded-md border border-[#C5A059]/45 shadow-sm">
              {/* Barra de Filtros US06 */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="font-serif font-normal text-neutral-900 text-xl">
                  Todas as Turmas ({filteredSchedules.length})
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  <Filter className="w-4 h-4 text-[#9A7630]" />
                  <select
                    value={filterDay}
                    onChange={(e) => setFilterDay(e.target.value)}
                    className="text-xs border border-neutral-300 rounded-md px-2.5 py-1.5 bg-white text-neutral-800 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  >
                    <option value="ALL">Todos os Dias</option>
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filterModality}
                    onChange={(e) => setFilterModality(e.target.value)}
                    className="text-xs border border-neutral-300 rounded-md px-2.5 py-1.5 bg-white text-neutral-800 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  >
                    <option value="ALL">Todas Modalidades</option>
                    {modalities.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filterTeacher}
                    onChange={(e) => setFilterTeacher(e.target.value)}
                    className="text-xs border border-neutral-300 rounded-md px-2.5 py-1.5 bg-white text-neutral-800 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  >
                    <option value="ALL">Todos Professores</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#C5A059]/30 text-[#9A7630] text-xs uppercase tracking-wider">
                      <th className="py-2.5 px-3">Dia / Horário</th>
                      <th className="py-2.5 px-3">Modalidade</th>
                      <th className="py-2.5 px-3">Professor</th>
                      <th className="py-2.5 px-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {filteredSchedules.map((s) => {
                      const dayObj = DAYS_OF_WEEK.find((d) => d.value === s.day_of_week);
                      const slotObj = VALID_SLOTS.find((sl) => sl.value === s.start_hour);
                      return (
                        <tr key={s.id} className="hover:bg-[#FAF8F5]/70">
                          <td className="py-3 px-3">
                            <div className="font-semibold text-neutral-900">{dayObj?.label}</div>
                            <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#C5A059]/50 text-[#9A7630] text-xs font-medium">
                              {slotObj?.label}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-full mr-2"
                              style={{ backgroundColor: s.modalities?.color_hex }}
                            />
                            <span className="font-medium text-neutral-900">
                              {s.modalities?.name}
                            </span>
                            <span className="block text-xs text-neutral-500">{s.level}</span>
                          </td>
                          <td className="py-3 px-3 text-neutral-700">
                            {s.profiles?.full_name}
                          </td>
                          <td className="py-3 px-3 text-right space-x-1">
                            <button
                              onClick={() => startEditSchedule(s)}
                              className="p-1.5 text-neutral-600 hover:bg-[#FAF8F5] hover:text-[#9A7630] rounded-md transition"
                              title="Editar"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteSchedule(s.id)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-md transition"
                              title="Excluir"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ==================== ABA 2: MODALIDADES DE DANÇA (US12) ==================== */}
        {activeTab === 'modalities' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <section className="bg-white p-6 rounded-md border border-[#C5A059]/45 shadow-sm h-fit">
              <h2 className="font-serif font-normal text-neutral-900 text-xl mb-4">
                {editingModId ? 'Editar Modalidade' : 'Nova Modalidade'}
              </h2>

              <form onSubmit={handleSaveModality} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Nome da Modalidade
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Sapateado"
                    value={modName}
                    onChange={(e) => setModName(e.target.value)}
                    className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Cor na Grade
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={modColor}
                      onChange={(e) => setModColor(e.target.value)}
                      className="h-10 w-16 rounded-md border border-neutral-300 cursor-pointer"
                    />
                    <span className="text-xs font-mono text-neutral-500">{modColor}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Descrição Breve (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={modDescription}
                    onChange={(e) => setModDescription(e.target.value)}
                    className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={modActive}
                    onChange={(e) => setModActive(e.target.checked)}
                    className="rounded text-[#C5A059] focus:ring-[#C5A059]"
                  />
                  Modalidade ativa para novos cadastros
                </label>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#C5A059] hover:bg-[#d6b36c] text-black font-semibold py-2.5 rounded-md text-sm transition"
                  >
                    <Plus className="w-4 h-4" />
                    {editingModId ? 'Salvar Modalidade' : 'Adicionar Modalidade'}
                  </button>
                  {editingModId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingModId(null);
                        setModName('');
                        setModDescription('');
                      }}
                      className="px-3 py-2.5 border border-neutral-300 hover:border-[#C5A059] rounded-md text-sm bg-white transition"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="lg:col-span-2 bg-white p-6 rounded-md border border-[#C5A059]/45 shadow-sm">
              <h2 className="font-serif font-normal text-neutral-900 text-xl mb-4">
                Modalidades Cadastradas ({modalities.length})
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {modalities.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-md border border-[#C5A059]/45 bg-white flex items-start justify-between gap-3"
                    style={{ borderLeftWidth: '5px', borderLeftColor: m.color_hex }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-medium text-neutral-900">{m.name}</span>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                            m.active
                              ? 'bg-[#FAF8F5] border border-[#C5A059]/50 text-[#9A7630]'
                              : 'bg-neutral-100 text-neutral-500'
                          }`}
                        >
                          {m.active ? 'Ativa' : 'Inativa'}
                        </span>
                      </div>
                      {m.description && (
                        <p className="text-xs text-neutral-500 mt-1">{m.description}</p>
                      )}
                    </div>

                    <button
                      onClick={() => startEditModality(m)}
                      className="p-1.5 text-neutral-600 hover:bg-[#FAF8F5] hover:text-[#9A7630] rounded-md transition"
                      title="Editar modalidade"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ==================== ABA 3: PROFESSORES & CREDENCIAIS (US11) ==================== */}
        {activeTab === 'teachers' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <section className="bg-white p-6 rounded-md border border-[#C5A059]/45 shadow-sm h-fit">
              <h2 className="font-serif font-normal text-neutral-900 text-xl mb-4">
                Cadastrar Professor / Acesso
              </h2>

              <form onSubmit={handleCreateTeacher} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Nome Completo
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Ana Silva"
                    value={profFullName}
                    onChange={(e) => setProfFullName(e.target.value)}
                    className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Ano de Nascimento
                  </label>
                  <input
                    type="number"
                    required
                    min={1940}
                    max={2015}
                    value={profBirthYear}
                    onChange={(e) => setProfBirthYear(e.target.value)}
                    className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Perfil de Acesso
                  </label>
                  <select
                    value={profRole}
                    onChange={(e) => setProfRole(e.target.value)}
                    className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  >
                    <option value="professor">Professor</option>
                    <option value="secretaria">Secretaria (Admin)</option>
                  </select>
                </div>

                {profFullName.trim() && (
                  <div className="bg-[#FAF8F5] p-3 rounded-md border border-[#C5A059]/45 text-xs text-neutral-600 space-y-1">
                    <div className="font-semibold text-neutral-900 flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5 text-[#9A7630]" />
                      Prévia das Credenciais:
                    </div>
                    <div>
                      Usuário: <strong>{generateCredentials(profFullName, profBirthYear).username}</strong>
                    </div>
                    <div>
                      Senha padrão: <strong>{generateCredentials(profFullName, profBirthYear).defaultPassword}</strong>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#C5A059] hover:bg-[#d6b36c] text-black font-semibold py-2.5 rounded-md text-sm transition"
                >
                  Gerar Acesso
                </button>
              </form>

              {createdCreds && (
                <div className="mt-4 p-4 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                  <p className="font-bold">Acesso criado! Repasse ao professor:</p>
                  <p>Login: <code>{createdCreds.username}</code></p>
                  <p>Senha: <code>{createdCreds.defaultPassword}</code></p>
                </div>
              )}
            </section>

            <section className="lg:col-span-2 bg-white p-6 rounded-md border border-[#C5A059]/45 shadow-sm">
              <h2 className="font-serif font-normal text-neutral-900 text-xl mb-4">
                Equipe Cadastrada ({teachers.length})
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#C5A059]/30 text-[#9A7630] text-xs uppercase tracking-wider">
                      <th className="py-2.5 px-3">Nome Completo</th>
                      <th className="py-2.5 px-3">Usuário (Login)</th>
                      <th className="py-2.5 px-3">Senha Inicial</th>
                      <th className="py-2.5 px-3">Perfil</th>
                      <th className="py-2.5 px-3">Modalidades Atribuídas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {teachers.map((t) => {
                      const defaultPass = generateCredentials(t.full_name, t.birth_year).defaultPassword;
                      const assignedIds = teacherModalities
                        .filter((tm) => tm.teacher_id === t.id)
                        .map((tm) => tm.modality_id);

                      return (
                        <tr key={t.id} className="hover:bg-[#FAF8F5]/70">
                          <td className="py-3 px-3 font-medium text-neutral-900">{t.full_name}</td>
                          <td className="py-3 px-3 font-mono text-xs text-neutral-700">{t.username}</td>
                          <td className="py-3 px-3 font-mono text-xs text-neutral-500">{defaultPass}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                                t.role === 'secretaria'
                                  ? 'bg-[#0A0A0A] text-[#E5C585]'
                                  : 'bg-[#FAF8F5] border border-[#C5A059]/50 text-[#9A7630]'
                              }`}
                            >
                              {t.role === 'secretaria' ? 'Secretaria' : 'Professor'}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex flex-wrap gap-1.5">
                              {modalities
                                .filter((m) => m.active)
                                .map((m) => {
                                  const isAssigned = assignedIds.includes(m.id);
                                  return (
                                    <button
                                      key={m.id}
                                      type="button"
                                      onClick={() => toggleTeacherModality(t.id, m.id)}
                                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                                        isAssigned
                                          ? 'bg-[#C5A059] text-black font-semibold'
                                          : 'border border-neutral-300 bg-white text-neutral-600 hover:border-[#C5A059]'
                                      }`}
                                      title={isAssigned ? 'Clique para remover' : 'Clique para atribuir'}
                                    >
                                      {m.name}
                                    </button>
                                  );
                                })}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
