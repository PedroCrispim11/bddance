import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Clock,
  AlertCircle,
  CheckCircle2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { DAYS_OF_WEEK, VALID_SLOTS, LEVELS } from '../lib/constants';
import ConfirmModal from '../components/ConfirmModal';

function SortButton({ label, sortKey, sortConfig, onSort }) {
  const active = sortConfig.key === sortKey;
  const SortIcon = !active
    ? ArrowUpDown
    : sortConfig.direction === 'asc'
      ? ArrowUp
      : ArrowDown;
  return (
    <button
      type="button"
      onClick={() => onSort(sortKey)}
      className="inline-flex items-center gap-1 text-left text-xs font-medium text-neutral-600 transition hover:text-neutral-900"
      aria-label={`Ordenar por ${label}${active ? (sortConfig.direction === 'asc' ? ', crescente' : ', decrescente') : ''}`}
    >
      {label}
      <SortIcon className={`h-3.5 w-3.5 ${active ? 'text-[#9A7630]' : 'text-neutral-400'}`} aria-hidden="true" />
    </button>
  );
}

function sortItems(items, sortConfig, getValue) {
  if (!sortConfig.key || !sortConfig.direction) return items;
  const direction = sortConfig.direction === 'asc' ? 1 : -1;
  return [...items].sort((left, right) =>
    String(getValue(left, sortConfig.key) ?? '').localeCompare(
      String(getValue(right, sortConfig.key) ?? ''),
      'pt-BR',
      { sensitivity: 'base', numeric: true }
    ) * direction
  );
}

export default function TeacherDashboard({ profile }) {
  const [myClasses, setMyClasses] = useState([]);
  const [modalities, setModalities] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startHour, setStartHour] = useState(18);
  const [modalityId, setModalityId] = useState('');
  const [level, setLevel] = useState('Iniciante');

  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const [confirmingSchedule, setConfirmingSchedule] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

  useEffect(() => {
    if (profile?.id) {
      loadData();
    }
  }, [profile]);

  async function loadData() {
    setLoading(true);
    const [{ data: tMods }, { data: scheds }] = await Promise.all([
      supabase
        .from('teacher_modalities')
        .select('modality_id, modalities(*)')
        .eq('teacher_id', profile.id),
      supabase
        .from('schedules')
        .select('*, modalities(name, color_hex)')
        .eq('teacher_id', profile.id)
        .eq('active', true)
        .order('day_of_week')
        .order('start_hour'),
    ]);

    const assignedMods = (tMods || [])
      .map((item) => item.modalities)
      .filter((m) => m && m.active)
      .sort((a, b) => a.name.localeCompare(b.name));

    setModalities(assignedMods);
    if (assignedMods.length > 0) {
      setModalityId((prev) =>
        assignedMods.some((m) => m.id === prev) ? prev : assignedMods[0].id
      );
    } else {
      setModalityId('');
    }
    if (scheds) setMyClasses(scheds);
    setLoading(false);
  }

  function startEdit(cls) {
    setEditingId(cls.id);
    setDayOfWeek(cls.day_of_week);
    setStartHour(cls.start_hour);
    setModalityId(cls.modality_id);
    setLevel(cls.level);
    setFeedback({ type: '', text: '' });
  }

  function resetForm() {
    setEditingId(null);
    setDayOfWeek(1);
    setStartHour(18);
    if (modalities[0]) setModalityId(modalities[0].id);
    setLevel('Iniciante');
  }

  async function handleSave(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    const payload = {
      teacher_id: profile.id,
      day_of_week: Number(dayOfWeek),
      start_hour: Number(startHour),
      modality_id: modalityId,
      level,
    };

    const conflicts = myClasses.filter((cls) =>
      cls.id !== editingId &&
      cls.day_of_week === payload.day_of_week &&
      cls.start_hour === payload.start_hour
    );

    if (conflicts.length > 0) {
      const details = conflicts.map((cls) => `${cls.modalities?.name || 'Modalidade não identificada'} (${cls.level})`).join(', ');
      const day = DAYS_OF_WEEK.find((item) => item.value === payload.day_of_week)?.label;
      const hour = VALID_SLOTS.find((item) => item.value === payload.start_hour)?.label;
      setPendingConfirmation({
        title: 'Conflito de horários',
        message: `${details} já está(ão) marcada(s) para este horário em ${day}, ${hour}. Deseja cadastrar esta aula mesmo assim?`,
        confirmLabel: 'Cadastrar mesmo assim',
        action: () => saveSchedule(payload, editingId),
      });
      return;
    }

    await saveSchedule(payload, editingId);
  }

  async function saveSchedule(payload, scheduleId) {

    const query = scheduleId
      ? supabase.from('schedules').update(payload).eq('id', scheduleId)
      : supabase.from('schedules').insert(payload);

    const { error } = await query;

    if (error) {
      if (error.code === '23505') {
        setFeedback({
          type: 'error',
          text: 'Não foi possível salvar: existe uma aula conflitante neste dia e horário.',
        });
      } else {
        setFeedback({ type: 'error', text: `Erro ao salvar: ${error.message}` });
      }
      return;
    }

    setFeedback({
      type: 'success',
      text: scheduleId ? 'Horário atualizado com sucesso!' : 'Novo horário cadastrado!',
    });
    resetForm();
    loadData();
  }

  async function confirmPendingSchedule() {
    if (!pendingConfirmation) return;
    setConfirmingSchedule(true);
    await pendingConfirmation.action();
    setConfirmingSchedule(false);
    setPendingConfirmation(null);
  }

  function handleDelete(id) {
    setDeleteId(id);
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const { error } = await supabase.from('schedules').delete().eq('id', deleteId);
    setDeleting(false);
    setDeleteId(null);
    if (!error) {
      setFeedback({ type: 'success', text: 'Aula removida da grade.' });
      loadData();
    }
  }

  function toggleSort(key) {
    setSortConfig((current) => {
      if (current.key !== key) return { key, direction: 'asc' };
      if (current.direction === 'asc') return { key, direction: 'desc' };
      return { key: null, direction: null };
    });
  }

  const sortedClasses = sortItems(myClasses, sortConfig, (cls, key) => {
    if (key === 'modality') return cls.modalities?.name;
    if (key === 'day') return DAYS_OF_WEEK.find((day) => day.value === cls.day_of_week)?.label;
    if (key === 'hour') return VALID_SLOTS.find((slot) => slot.value === cls.start_hour)?.label;
    return cls[key];
  });

  return (
    <div className="min-h-[calc(100vh-4rem)] overflow-x-hidden bg-[#FAF8F5] text-neutral-900 selection:bg-[#C5A059] selection:text-black">
      <header className="bg-[#0A0A0A] text-white border-b border-[#C5A059]/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-[#D8B878] uppercase tracking-[0.24em] text-xs font-medium">
            Portal do Professor
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-white">
            Olá, Prof. {profile?.full_name}
          </h1>
          <p className="mt-1.5 text-sm text-neutral-300">
            Gerencie suas turmas e horários semanais (aulas de 1 hora • 09h–12h e 17h–21h)
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {feedback.text && (
          <div
            className={`mb-6 px-4 py-3 rounded-md text-sm flex items-center gap-2 border ${feedback.type === 'error'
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulário US02 / US03 */}
          <section className="bg-white p-6 rounded-md border border-[#C5A059]/45 shadow-sm h-fit">
            <h2 className="font-serif font-normal text-neutral-900 text-xl mb-4">
              {editingId ? 'Editar Horário' : 'Cadastrar Novo Horário'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Dia da Semana
                </label>
                <select
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(Number(e.target.value))}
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
                  Bloco de Horário (1h)
                </label>
                <select
                  value={startHour}
                  onChange={(e) => setStartHour(Number(e.target.value))}
                  className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                >
                  {VALID_SLOTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label} ({s.shift})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Modalidade
                </label>
                <select
                  value={modalityId}
                  onChange={(e) => setModalityId(e.target.value)}
                  required
                  disabled={modalities.length === 0}
                  className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] disabled:bg-neutral-100 disabled:text-neutral-500"
                >
                  {modalities.length === 0 ? (
                    <option value="">Nenhuma modalidade atribuída</option>
                  ) : (
                    modalities.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))
                  )}
                </select>
                {modalities.length === 0 && (
                  <p className="mt-1 text-xs text-[#9A7630]">
                    Solicite à Secretaria a atribuição das suas modalidades.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Nível da Turma
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={modalities.length === 0}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#C5A059] hover:bg-[#d6b36c] disabled:opacity-50 text-black font-semibold py-2.5 rounded-md text-sm transition"
                >
                  <Plus className="w-4 h-4" />
                  {editingId ? 'Salvar Alterações' : 'Cadastrar Horário'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2.5 border border-neutral-300 hover:border-[#C5A059] text-neutral-700 rounded-md text-sm bg-white transition"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Lista de Aulas do Professor US01 */}
          <section className="lg:col-span-2 bg-white p-6 rounded-md border border-[#C5A059]/45 shadow-sm">
            <h2 className="font-serif font-normal text-neutral-900 text-xl mb-4">
              Minhas Turmas Cadastradas ({myClasses.length})
            </h2>

            {loading ? (
              <p className="text-neutral-500 text-sm">Carregando suas turmas...</p>
            ) : myClasses.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-[#C5A059]/45 rounded-md text-neutral-500 text-sm">
                Você ainda não cadastrou nenhum horário. Use o formulário ao lado para começar.
              </div>
            ) : (
              <>
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span className="text-xs text-neutral-500">Ordenar:</span>
                  <SortButton label="Modalidade" sortKey="modality" sortConfig={sortConfig} onSort={toggleSort} />
                  <SortButton label="Nível" sortKey="level" sortConfig={sortConfig} onSort={toggleSort} />
                  <SortButton label="Dia" sortKey="day" sortConfig={sortConfig} onSort={toggleSort} />
                  <SortButton label="Horário" sortKey="hour" sortConfig={sortConfig} onSort={toggleSort} />
                </div>
                <div className="space-y-3">
                  {sortedClasses.map((cls) => {
                    const dayLabel = DAYS_OF_WEEK.find((d) => d.value === cls.day_of_week)?.label;
                    const slotLabel = VALID_SLOTS.find((s) => s.value === cls.start_hour)?.label;

                    return (
                      <div
                        key={cls.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-md border border-[#C5A059]/45 bg-white hover:border-[#C5A059] transition"
                        style={{
                          borderLeftWidth: '5px',
                          borderLeftColor: cls.modalities?.color_hex || '#C5A059',
                        }}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-medium text-neutral-900 text-base">
                              {cls.modalities?.name}
                            </span>
                            <span className="text-xs bg-[#FAF8F5] border border-[#C5A059]/50 text-[#9A7630] px-2.5 py-0.5 rounded-full font-medium">
                              {cls.level}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-neutral-600 mt-1">
                            <span className="font-medium">{dayLabel}</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-[#9A7630]" />
                              {slotLabel}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            onClick={() => startEdit(cls)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 bg-white border border-neutral-300 hover:border-[#C5A059] px-3 py-2 rounded-md transition"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(cls.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 px-3 py-2 rounded-md transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Excluir
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      </main>
      <ConfirmModal
        open={Boolean(pendingConfirmation)}
        title={pendingConfirmation?.title || ''}
        message={pendingConfirmation?.message || ''}
        confirmLabel={pendingConfirmation?.confirmLabel || 'Confirmar'}
        loading={confirmingSchedule}
        onConfirm={confirmPendingSchedule}
        onCancel={() => setPendingConfirmation(null)}
      />
      <ConfirmModal
        open={Boolean(deleteId)}
        title="Remover aula da grade"
        message="Deseja realmente remover esta aula da sua grade?"
        confirmLabel="Remover aula"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
