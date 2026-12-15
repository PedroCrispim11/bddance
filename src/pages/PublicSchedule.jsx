import { useEffect, useState } from 'react';
import { Filter, Clock, User, Sparkles } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DAYS_OF_WEEK, VALID_SLOTS } from '../lib/constants';

const MOCK_SCHEDULES = [
  {
    id: '1',
    day_of_week: 1,
    start_hour: 9,
    level: 'Baby Class',
    modalities: { name: 'Baby Class', color_hex: '#F59E0B' },
    profiles: { full_name: 'Ana Silva' },
  },
  {
    id: '2',
    day_of_week: 1,
    start_hour: 18,
    level: 'Iniciante',
    modalities: { name: 'Ballet Clássico', color_hex: '#E11D48' },
    profiles: { full_name: 'Ana Silva' },
  },
  {
    id: '3',
    day_of_week: 2,
    start_hour: 19,
    level: 'Intermediário',
    modalities: { name: 'Danças Urbanas', color_hex: '#7C3AED' },
    profiles: { full_name: 'Carlos Mendes' },
  },
  {
    id: '4',
    day_of_week: 3,
    start_hour: 18,
    level: 'Livre',
    modalities: { name: 'Jazz Dance', color_hex: '#2563EB' },
    profiles: { full_name: 'Ana Silva' },
  },
];

export default function PublicSchedule() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedModality, setSelectedModality] = useState('ALL');
  const [selectedShift, setSelectedShift] = useState('ALL');
  const [selectedDay, setSelectedDay] = useState('ALL');

  useEffect(() => {
    fetchSchedules();
  }, []);

  async function fetchSchedules() {
    setLoading(true);
    if (!isSupabaseConfigured) {
      setSchedules(MOCK_SCHEDULES);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('schedules')
      .select(`
        id,
        day_of_week,
        start_hour,
        level,
        modalities ( id, name, color_hex ),
        profiles ( id, full_name )
      `)
      .eq('active', true)
      .order('day_of_week', { ascending: true })
      .order('start_hour', { ascending: true });

    if (!error && data) {
      setSchedules(data);
    }
    setLoading(false);
  }

  const modalityOptions = Array.from(
    new Set(schedules.map((s) => s.modalities?.name).filter(Boolean))
  );

  const filteredSchedules = schedules.filter((item) => {
    if (selectedModality !== 'ALL' && item.modalities?.name !== selectedModality) {
      return false;
    }
    if (selectedDay !== 'ALL' && item.day_of_week !== Number(selectedDay)) {
      return false;
    }
    if (selectedShift === 'Manhã' && item.start_hour >= 12) return false;
    if (selectedShift === 'Noite' && item.start_hour < 17) return false;
    return true;
  });

  const visibleDays =
    selectedDay === 'ALL'
      ? DAYS_OF_WEEK
      : DAYS_OF_WEEK.filter((d) => d.value === Number(selectedDay));

  const visibleSlots = VALID_SLOTS.filter((slot) => {
    if (selectedShift === 'ALL') return true;
    return slot.shift === selectedShift;
  });

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {!isSupabaseConfigured && (
        <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>
            <strong>Modo Demonstração:</strong> Configure o arquivo <code>.env</code> com as chaves do Supabase para conectar ao banco real.
          </span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Grade de Horários
          </h1>
          <p className="text-slate-600 mt-1">
            Funcionamento de Segunda a Sábado • Turnos das 09h às 12h e das 17h às 21h
          </p>
        </div>

        {/* Filtros Públicos (US10) */}
        <div className="flex flex-wrap items-center gap-2.5 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
          <Filter className="w-4 h-4 text-slate-400 ml-1" />

          <select
            value={selectedModality}
            onChange={(e) => setSelectedModality(e.target.value)}
            className="text-sm border-slate-200 rounded-lg bg-slate-50 px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="ALL">Todas as Modalidades</option>
            {modalityOptions.map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>

          <select
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value)}
            className="text-sm border-slate-200 rounded-lg bg-slate-50 px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="ALL">Todos os Dias</option>
            {DAYS_OF_WEEK.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>

          <select
            value={selectedShift}
            onChange={(e) => setSelectedShift(e.target.value)}
            className="text-sm border-slate-200 rounded-lg bg-slate-50 px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="ALL">Manhã e Noite</option>
            <option value="Manhã">Manhã (09h - 12h)</option>
            <option value="Noite">Noite (17h - 21h)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Carregando grade de horários...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-slate-900 text-white text-left text-sm">
                <th className="py-3.5 px-4 font-semibold w-36">Horário</th>
                {visibleDays.map((day) => (
                  <th key={day.value} className="py-3.5 px-4 font-semibold">
                    {day.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {visibleSlots.map((slot) => (
                <tr key={slot.value} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-medium text-slate-700 whitespace-nowrap align-top bg-slate-50/50">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {slot.label}
                    </div>
                    <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                      {slot.shift}
                    </span>
                  </td>

                  {visibleDays.map((day) => {
                    const cellClasses = filteredSchedules.filter(
                      (s) => s.day_of_week === day.value && s.start_hour === slot.value
                    );

                    return (
                      <td key={day.value} className="p-2.5 align-top border-l border-slate-100">
                        {cellClasses.length === 0 ? (
                          <div className="h-14 rounded-lg border border-dashed border-slate-200/80 flex items-center justify-center text-xs text-slate-300">
                            —
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {cellClasses.map((cls) => (
                              <div
                                key={cls.id}
                                className="p-2.5 rounded-xl border border-slate-200/80 bg-white shadow-xs"
                                style={{
                                  borderLeftWidth: '4px',
                                  borderLeftColor: cls.modalities?.color_hex || '#2563EB',
                                }}
                              >
                                <div className="font-bold text-slate-900 leading-snug">
                                  {cls.modalities?.name}
                                </div>
                                <div className="text-xs font-medium text-slate-600 mt-0.5">
                                  Nível: {cls.level}
                                </div>
                                <div className="flex items-center gap-1 text-xs text-slate-500 mt-1.5 pt-1 border-t border-slate-100">
                                  <User className="w-3 h-3" />
                                  <span>Prof. {cls.profiles?.full_name}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
