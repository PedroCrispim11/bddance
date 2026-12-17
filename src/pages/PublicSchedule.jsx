import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Clock, User, Sparkles } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DAYS_OF_WEEK, VALID_SLOTS } from '../lib/constants';

const HIDE_TEACHERS_IN_PUBLIC_SCHEDULE = false;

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
  const [searchParams, setSearchParams] = useSearchParams();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedModality, setSelectedModality] = useState(
    () => searchParams.get('modalidade') || 'ALL'
  );
  const [selectedTeacher, setSelectedTeacher] = useState(
    () => searchParams.get('professor') || 'ALL'
  );
  const [selectedShift, setSelectedShift] = useState('ALL');
  const [selectedDay, setSelectedDay] = useState('ALL');

  useEffect(() => {
    const paramModality = searchParams.get('modalidade');
    if (paramModality) {
      setSelectedModality(paramModality);
    }
  }, [searchParams]);

  useEffect(() => {
    setSelectedTeacher(searchParams.get('professor') || 'ALL');
  }, [searchParams]);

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
  const teacherOptions = Array.from(
    new Set(schedules.map((s) => s.profiles?.full_name).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base', numeric: true }));

  function handleTeacherChange(event) {
    const teacher = event.target.value;
    setSelectedTeacher(teacher);
    const nextParams = new URLSearchParams(searchParams);
    if (teacher === 'ALL') nextParams.delete('professor');
    else nextParams.set('professor', teacher);
    setSearchParams(nextParams, { replace: true });
  }

  useEffect(() => {
    if (!loading && selectedModality !== 'ALL' && !modalityOptions.includes(selectedModality)) {
      setSelectedModality('ALL');
    }
  }, [loading, schedules]);

  const filteredSchedules = schedules.filter((item) => {
    if (selectedModality !== 'ALL' && item.modalities?.name !== selectedModality) {
      return false;
    }
    if (
      !HIDE_TEACHERS_IN_PUBLIC_SCHEDULE &&
      selectedTeacher !== 'ALL' &&
      item.profiles?.full_name !== selectedTeacher
    ) {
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
    <div className="min-h-[calc(100vh-4rem)] overflow-x-hidden bg-[#FAF8F5] text-neutral-900 selection:bg-[#C5A059] selection:text-black">
      <header className="bg-[#0A0A0A] text-white border-b border-[#C5A059]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-[#D8B878] uppercase tracking-[0.24em] text-xs font-medium">
            Grade Oficial • Beth Dorça Dance
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-white">
            Grade de Horários
          </h1>
          <p className="mt-1.5 text-sm text-neutral-300">
            Funcionamento de Segunda a Sábado • Turnos das 09h às 12h e das 17h às 21h
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isSupabaseConfigured && (
          <div className="mb-6 bg-[#FAF8F5] border border-[#C5A059]/50 text-[#9A7630] px-4 py-3 rounded-md text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              <strong>Modo Demonstração:</strong> Configure o arquivo <code>.env</code> com as chaves do Supabase para conectar ao banco real.
            </span>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h2 className="font-serif text-xl text-neutral-900">
            Turmas e Turnos Disponíveis
          </h2>

          {/* Filtros Públicos (US10) */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 bg-white p-3 rounded-md border border-[#C5A059]/45 shadow-sm">
            <Filter className="w-4 h-4 text-[#9A7630] ml-1 hidden sm:block" />

            <select
              value={selectedModality}
              onChange={(e) => setSelectedModality(e.target.value)}
              className="w-full sm:w-auto text-sm border border-neutral-300 rounded-md bg-white px-3 py-1.5 text-neutral-800 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
            >
              <option value="ALL">Todas as Modalidades</option>
              {modalityOptions.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>

            {!HIDE_TEACHERS_IN_PUBLIC_SCHEDULE && (
              <select
                value={selectedTeacher}
                onChange={handleTeacherChange}
                className="w-full sm:w-auto text-sm border border-neutral-300 rounded-md bg-white px-3 py-1.5 text-neutral-800 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
              >
                <option value="ALL">Todos os Professores</option>
                {teacherOptions.map((teacher) => (
                  <option key={teacher} value={teacher}>
                    {teacher}
                  </option>
                ))}
              </select>
            )}

            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="w-full sm:w-auto text-sm border border-neutral-300 rounded-md bg-white px-3 py-1.5 text-neutral-800 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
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
              className="w-full sm:w-auto text-sm border border-neutral-300 rounded-md bg-white px-3 py-1.5 text-neutral-800 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
            >
              <option value="ALL">Manhã e Noite</option>
              <option value="Manhã">Manhã (09h - 12h)</option>
              <option value="Noite">Noite (17h - 21h)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-neutral-500">Carregando grade de horários...</div>
        ) : (
          <div className="bg-white rounded-md border border-[#C5A059]/45 shadow-sm overflow-x-auto">
            <table className="w-full border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-[#0A0A0A] text-white text-center text-sm border-b border-[#C5A059]/40">
                  <th className="py-3.5 px-4 font-semibold w-36 text-[#E5C585]">Horário</th>
                  {visibleDays.map((day) => (
                    <th key={day.value} className="py-3.5 px-4 font-semibold">
                      {day.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-sm">
                {visibleSlots.map((slot) => (
                  <tr key={slot.value} className="hover:bg-[#FAF8F5]/60">
                    <td className="py-3.5 px-4 font-medium text-neutral-800 whitespace-nowrap align-top bg-[#FAF8F5]">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#9A7630]" />
                        {slot.label}
                      </div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#C5A059]/50 text-[#9A7630] text-[10px] uppercase tracking-wider font-semibold">
                        {slot.shift}
                      </span>
                    </td>

                    {visibleDays.map((day) => {
                      const cellClasses = filteredSchedules.filter(
                        (s) => s.day_of_week === day.value && s.start_hour === slot.value
                      );

                      return (
                        <td key={day.value} className="p-2.5 align-top border-l border-neutral-100">
                          {cellClasses.length === 0 ? (
                            <div className="h-14 rounded-md border border-dashed border-neutral-200 flex items-center justify-center text-xs text-neutral-300">
                              —
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {cellClasses.map((cls) => (
                                <div
                                  key={cls.id}
                                  className="p-2.5 rounded-md border border-[#C5A059]/45 bg-white shadow-sm"
                                  style={{
                                    borderLeftWidth: '4px',
                                    borderLeftColor: cls.modalities?.color_hex || '#C5A059',
                                  }}
                                >
                                  <div className="font-serif font-medium text-neutral-900 leading-snug">
                                    {cls.modalities?.name}
                                  </div>
                                  {cls.level && cls.level !== 'Não se aplica' && cls.level !== 'Livre' && (
                                    <div className="text-xs font-medium text-neutral-600 mt-0.5">
                                      {cls.level}
                                    </div>
                                  )}
                                  {!HIDE_TEACHERS_IN_PUBLIC_SCHEDULE && (
                                    <div className="flex items-center gap-1 text-xs text-neutral-500 mt-1.5 pt-1 border-t border-neutral-100">
                                      <User className="w-3 h-3 text-[#9A7630]" />
                                      <span>
                                        {cls.profiles?.full_name
                                          ? `Prof. ${cls.profiles.full_name}`
                                          : 'A definir'}
                                      </span>

                                    </div>
                                  )}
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
    </div>
  );
}
