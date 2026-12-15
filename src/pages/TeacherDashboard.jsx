import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { DAYS_OF_WEEK, VALID_SLOTS, LEVELS } from '../lib/constants';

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

  useEffect(() => {
    if (profile?.id) {
      loadData();
    }
  }, [profile]);

  async function loadData() {
    setLoading(true);
    const [{ data: mods }, { data: scheds }] = await Promise.all([
      supabase.from('modalities').select('*').eq('active', true).order('name'),
      supabase
        .from('schedules')
        .select('*, modalities(name, color_hex)')
        .eq('teacher_id', profile.id)
        .eq('active', true)
        .order('day_of_week')
        .order('start_hour'),
    ]);

    if (mods) {
      setModalities(mods);
      if (mods.length > 0 && !modalityId) setModalityId(mods[0].id);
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

    const query = editingId
      ? supabase.from('schedules').update(payload).eq('id', editingId)
      : supabase.from('schedules').insert(payload);

    const { error } = await query;

    if (error) {
      if (error.code === '23505') {
        setFeedback({
          type: 'error',
          text: 'Você já possui uma aula cadastrada neste mesmo dia e horário.',
        });
      } else {
        setFeedback({ type: 'error', text: `Erro ao salvar: ${error.message}` });
      }
      return;
    }

    setFeedback({
      type: 'success',
      text: editingId ? 'Horário atualizado com sucesso!' : 'Novo horário cadastrado!',
    });
    resetForm();
    loadData();
  }

  async function handleDelete(id) {
    if (!window.confirm('Deseja realmente remover esta aula da sua grade?')) return;
    const { error } = await supabase.from('schedules').delete().eq('id', id);
    if (!error) {
      setFeedback({ type: 'success', text: 'Aula removida da grade.' });
      loadData();
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Olá, Prof. {profile?.full_name}
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Gerencie suas turmas e horários semanais (aulas de 1 hora • 09h–12h e 17h–21h)
        </p>
      </div>

      {feedback.text && (
        <div
          className={`mb-6 px-4 py-3 rounded-xl text-sm flex items-center gap-2 border ${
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulário US02 / US03 */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
          <h2 className="font-bold text-slate-900 text-lg mb-4">
            {editingId ? 'Editar Horário' : 'Cadastrar Novo Horário'}
          </h2>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Dia da Semana
              </label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(Number(e.target.value))}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Bloco de Horário (1h)
              </label>
              <select
                value={startHour}
                onChange={(e) => setStartHour(Number(e.target.value))}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              >
                {VALID_SLOTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label} ({s.shift})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Modalidade
              </label>
              <select
                value={modalityId}
                onChange={(e) => setModalityId(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              >
                {modalities.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nível da Turma
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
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
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2.5 rounded-xl text-sm transition"
              >
                <Plus className="w-4 h-4" />
                {editingId ? 'Salvar Alterações' : 'Cadastrar Horário'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 border border-slate-300 text-slate-700 rounded-xl text-sm hover:bg-slate-50"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Lista de Aulas do Professor US01 */}
        <section className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="font-bold text-slate-900 text-lg mb-4">
            Minhas Turmas Cadastradas ({myClasses.length})
          </h2>

          {loading ? (
            <p className="text-slate-500 text-sm">Carregando suas turmas...</p>
          ) : myClasses.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl text-slate-500 text-sm">
              Você ainda não cadastrou nenhum horário. Use o formulário ao lado para começar.
            </div>
          ) : (
            <div className="space-y-3">
              {myClasses.map((cls) => {
                const dayLabel = DAYS_OF_WEEK.find((d) => d.value === cls.day_of_week)?.label;
                const slotLabel = VALID_SLOTS.find((s) => s.value === cls.start_hour)?.label;

                return (
                  <div
                    key={cls.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition"
                    style={{
                      borderLeftWidth: '5px',
                      borderLeftColor: cls.modalities?.color_hex || '#2563EB',
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {cls.modalities?.name}
                        </span>
                        <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-medium">
                          {cls.level}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-600 mt-1">
                        <span className="font-medium">{dayLabel}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {slotLabel}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => startEdit(cls)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(cls.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-2 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Excluir
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
