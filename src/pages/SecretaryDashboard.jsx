import { useEffect, useRef, useState } from 'react';
import {
  Users,
  Calendar,
  Palette,
  Plus,
  Pencil,
  Trash2,
  Filter,
  KeyRound,
  ChevronDown,
  Search,
  X,
  Check,
  CheckCircle2,
  AlertCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Upload,
  FileText,
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import ConfirmModal from '../components/ConfirmModal';
import {
  DAYS_OF_WEEK,
  VALID_SLOTS,
  LEVELS,
  generateCredentials,
} from '../lib/constants';

function ModalityMultiSelect({ modalities, selectedIds, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeModalities = modalities.filter((m) => m.active);
  const filtered = activeModalities.filter((m) =>
    m.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const selectedModalities = activeModalities.filter((m) => selectedIds.includes(m.id));

  function toggle(id) {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((item) => item !== id)
        : [...selectedIds, id]
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-md border border-neutral-300 bg-white px-3 py-2 text-left text-sm text-neutral-900 transition hover:border-[#C5A059] focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
      >
        <span className={selectedModalities.length === 0 ? 'text-neutral-400' : 'text-neutral-900'}>
          {selectedModalities.length === 0
            ? 'Selecionar modalidades...'
            : `${selectedModalities.length} modalidade${selectedModalities.length > 1 ? 's' : ''} selecionada${selectedModalities.length > 1 ? 's' : ''}`}
        </span>
        <ChevronDown className={`h-4 w-4 text-[#9A7630] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {selectedModalities.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selectedModalities.map((m) => (
            <span
              key={m.id}
              className="inline-flex items-center gap-1 rounded-full border border-[#C5A059]/50 bg-[#FAF8F5] px-2.5 py-0.5 text-xs font-medium text-[#9A7630]"
            >
              <span>{m.name}</span>
              <button
                type="button"
                onClick={() => toggle(m.id)}
                className="rounded-full p-0.5 hover:bg-[#C5A059]/20"
                aria-label={`Remover ${m.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {open && (
        <div className="mt-1.5 w-full rounded-md border border-[#C5A059]/45 bg-white shadow-sm">
          <div className="border-b border-neutral-100 p-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar modalidade..."
                className="w-full rounded-md border border-neutral-300 bg-white py-1.5 pl-8 pr-3 text-xs text-neutral-900 focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
              />
            </div>
          </div>

          <div className="max-h-40 overflow-y-auto p-1.5">
            {filtered.length === 0 ? (
              <p className="py-3 text-center text-xs text-neutral-400">
                Nenhuma modalidade encontrada.
              </p>
            ) : (
              filtered.map((m) => {
                const isSelected = selectedIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggle(m.id)}
                    className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs transition ${isSelected
                      ? 'bg-[#FAF8F5] font-semibold text-[#9A7630]'
                      : 'text-neutral-700 hover:bg-neutral-50'
                      }`}
                  >
                    <span>{m.name}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-[#C5A059]" />}
                  </button>
                );
              })
            )}
          </div>

          <div className="flex justify-end border-t border-neutral-100 px-2.5 py-1.5">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-[#9A7630] hover:text-neutral-900 transition"
            >
              Concluir
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SortButton({ label, sortKey, sortConfig, onSort, className = '' }) {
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
      className={`inline-flex items-center gap-1 text-left transition hover:text-neutral-900 ${className}`}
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

function normalizeCsvValue(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function parseCsvRecords(text) {
  const source = text.replace(/^\uFEFF/, '');
  const firstLine = source.split(/\r?\n/, 1)[0] || '';
  const countOutsideQuotes = (delimiter) => {
    let count = 0;
    let quoted = false;
    for (let index = 0; index < firstLine.length; index += 1) {
      if (firstLine[index] === '"') {
        if (quoted && firstLine[index + 1] === '"') index += 1;
        else quoted = !quoted;
      } else if (!quoted && firstLine[index] === delimiter) {
        count += 1;
      }
    }
    return count;
  };
  const delimiter = countOutsideQuotes(';') > countOutsideQuotes(',') ? ';' : ',';
  const records = [];
  let record = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && character === delimiter) {
      record.push(field.trim());
      field = '';
    } else if (!quoted && (character === '\n' || character === '\r')) {
      if (character === '\r' && source[index + 1] === '\n') index += 1;
      record.push(field.trim());
      if (record.some((value) => value !== '')) records.push(record);
      record = [];
      field = '';
    } else {
      field += character;
    }
  }

  record.push(field.trim());
  if (record.some((value) => value !== '')) records.push(record);
  return records;
}

export default function SecretaryDashboard() {
  const [activeTab, setActiveTab] = useState('schedules'); // schedules | teachers | modalities

  const [schedules, setSchedules] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [modalities, setModalities] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const [confirmingAction, setConfirmingAction] = useState(false);
  const [scheduleSortConfig, setScheduleSortConfig] = useState({ key: null, direction: null });
  const [teacherSortConfig, setTeacherSortConfig] = useState({ key: null, direction: null });
  const [modalitySortConfig, setModalitySortConfig] = useState({ key: null, direction: null });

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
  const [csvFileName, setCsvFileName] = useState('');
  const [csvPreview, setCsvPreview] = useState([]);
  const [csvImporting, setCsvImporting] = useState(false);
  const [csvImportSummary, setCsvImportSummary] = useState(null);

  // Form Professor (US11)
  const [profFullName, setProfFullName] = useState('');
  const [profBirthYear, setProfBirthYear] = useState(1995);
  const [profRole, setProfRole] = useState('professor');
  const [profModalityIds, setProfModalityIds] = useState([]);
  const [createdCreds, setCreatedCreds] = useState(null);

  // Modal Edição de Professor
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [editTeacherName, setEditTeacherName] = useState('');
  const [editTeacherBirthYear, setEditTeacherBirthYear] = useState(1995);
  const [editTeacherRole, setEditTeacherRole] = useState('professor');
  const [editTeacherModalityIds, setEditTeacherModalityIds] = useState([]);
  const [deleteSchedId, setDeleteSchedId] = useState(null);
  const [deletingSched, setDeletingSched] = useState(false);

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
      requestTeacherModalityAssignment(
        [{ teacher_id: teacherId, modality_id: modalityId }],
        'Modalidade atribuída ao professor.'
      );
    }
  }

  function getTeacherScheduleConflicts(teacherId) {
    const grouped = schedules.reduce((groups, schedule) => {
      if (schedule.teacher_id !== teacherId) return groups;
      const key = `${schedule.day_of_week}-${schedule.start_hour}`;
      groups[key] = [...(groups[key] || []), schedule];
      return groups;
    }, {});

    return Object.values(grouped).filter((group) => group.length > 1);
  }

  async function saveTeacherModalityLinks(links, successText) {
    const { data, error } = await supabase
      .from('teacher_modalities')
      .insert(links)
      .select();

    if (error) {
      setFeedback({
        type: 'error',
        text: error.code === '23505'
          ? 'Esta modalidade já está atribuída ao professor.'
          : `Erro ao atribuir modalidade: ${error.message}`,
      });
      return false;
    }

    if (data) setTeacherModalities((prev) => [...prev, ...data]);
    if (successText) setFeedback({ type: 'success', text: successText });
    return true;
  }

  function requestTeacherModalityAssignment(links, successText, onSuccess) {
    const conflicts = getTeacherScheduleConflicts(links[0]?.teacher_id);
    const action = async () => {
      if (await saveTeacherModalityLinks(links, successText)) onSuccess?.();
    };

    if (conflicts.length > 0) {
      const details = conflicts.map((group) => {
        const day = DAYS_OF_WEEK.find((item) => item.value === group[0].day_of_week)?.label;
        const hour = VALID_SLOTS.find((item) => item.value === group[0].start_hour)?.label;
        const classes = group.map((schedule) => {
          const modality = schedule.modalities?.name || modalities.find((item) => item.id === schedule.modality_id)?.name;
          return `${modality || 'Modalidade não identificada'} (${schedule.level})`;
        }).join(', ');
        return `${day}, ${hour}: ${classes}`;
      }).join('; ');

      setPendingConfirmation({
        title: 'Conflito de horários existente',
        message: `Este professor já possui aulas simultâneas: ${details}. Deseja atribuir a modalidade mesmo assim?`,
        confirmLabel: 'Cadastrar mesmo assim',
        action,
      });
      return;
    }

    action();
  }

  async function confirmPendingAction() {
    if (!pendingConfirmation) return;
    setConfirmingAction(true);
    await pendingConfirmation.action();
    setConfirmingAction(false);
    setPendingConfirmation(null);
  }

  async function handleScheduleCsvChange(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setCsvFileName(file.name);
    setCsvPreview([]);
    setCsvImportSummary(null);
    setFeedback({ type: '', text: '' });

    try {
      const records = parseCsvRecords(await file.text());
      if (records.length < 2) {
        setFeedback({ type: 'error', text: 'O CSV precisa conter cabeçalho e ao menos uma linha de horário.' });
        return;
      }

      const headers = records[0].map((header) => normalizeCsvValue(header).replace(/\s+/g, '_'));
      const requiredHeaders = ['dia_semana', 'horario_inicio', 'modalidade', 'nivel'];
      const missingHeaders = requiredHeaders.filter((header) => !headers.includes(header));
      if (missingHeaders.length > 0) {
        setCsvPreview([{
          line: 1,
          values: {},
          errors: [`Cabeçalho ausente: ${missingHeaders.join(', ')}`],
          payload: null,
        }]);
        return;
      }

      const validLevels = ['Iniciante', 'Intermediário', 'Avançado', 'Não se aplica'];
      const allowedHours = new Set([9, 10, 11, 17, 18, 19, 20]);
      const weekdayNames = [
        'segunda-feira',
        'terca-feira',
        'quarta-feira',
        'quinta-feira',
        'sexta-feira',
        'sabado',
      ];
      const rows = records.slice(1).map((cells, index) => {
        const values = Object.fromEntries(headers.map((header, cellIndex) => [header, cells[cellIndex] || '']));
        const errors = [];
        const dayValue = normalizeCsvValue(values.dia_semana);
        const namedDay = weekdayNames.indexOf(dayValue) + 1;
        const day = /^\d+$/.test(dayValue)
          ? Number(dayValue)
          : namedDay || DAYS_OF_WEEK.find((item) => normalizeCsvValue(item.label) === dayValue)?.value;
        if (!Number.isInteger(day) || day < 1 || day > 6) errors.push('Dia da semana inválido. Use Segunda-feira a Sábado ou 1 a 6.');

        const timeMatch = normalizeCsvValue(values.horario_inicio).match(/^(\d{1,2})(?:(?::|h)(\d{2}))?$/);
        const hour = timeMatch && (!timeMatch[2] || Number(timeMatch[2]) === 0) ? Number(timeMatch[1]) : NaN;
        if (!allowedHours.has(hour)) errors.push('Horário inválido. Use 09, 10, 11, 17, 18, 19 ou 20 horas.');

        const modality = modalities.find((item) => normalizeCsvValue(item.name) === normalizeCsvValue(values.modalidade));
        if (!modality) errors.push(`Modalidade não encontrada: ${values.modalidade || '(vazia)'}.`);

        const rawLevel = values.nivel.trim();
        const level = rawLevel
          ? validLevels.find((candidate) => normalizeCsvValue(candidate) === normalizeCsvValue(rawLevel))
          : 'Não se aplica';
        if (!level) errors.push(`Nível inválido: ${rawLevel}.`);

        const teacherName = String(values.professor || '').trim();
        let teacherId = null;
        if (teacherName && normalizeCsvValue(teacherName) !== 'a definir') {
          const teacher = teachers.find((item) =>
            normalizeCsvValue(item.full_name) === normalizeCsvValue(teacherName) ||
            normalizeCsvValue(item.username) === normalizeCsvValue(teacherName)
          );
          if (teacher) teacherId = teacher.id;
          else errors.push(`Professor não encontrado por nome ou usuário: ${teacherName}.`);
        }

        return {
          line: index + 2,
          values,
          errors,
          payload: errors.length === 0
            ? {
              teacher_id: teacherId,
              modality_id: modality.id,
              day_of_week: day,
              start_hour: hour,
              level,
            }
            : null,
        };
      });

      setCsvPreview(rows);
      if (rows.length === 0) setFeedback({ type: 'error', text: 'O CSV não contém linhas para importar.' });
    } catch (error) {
      setFeedback({ type: 'error', text: `Não foi possível ler o CSV: ${error.message}` });
    }
  }

  async function insertCsvSchedules(rows) {
    setCsvImporting(true);
    setCsvImportSummary(null);
    const { data: insertedSchedules, error } = await supabase
      .from('schedules')
      .insert(rows)
      .select();

    if (error) {
      setCsvImporting(false);
      setFeedback({ type: 'error', text: `Erro ao importar horários: ${error.message}` });
      return;
    }

    setCsvPreview([]);
    setCsvFileName('');

    const imported = insertedSchedules || [];
    const unassigned = imported.filter((schedule) => !schedule.teacher_id);
    const modalityIds = [...new Set(unassigned.map((schedule) => schedule.modality_id))];
    let teacherLinks = [];

    if (modalityIds.length > 0) {
      const { data, error: linksError } = await supabase
        .from('teacher_modalities')
        .select('teacher_id, modality_id')
        .in('modality_id', modalityIds);

      if (linksError) {
        setCsvImporting(false);
        setCsvImportSummary({ added: imported.length, automatic: 0, confirmed: 0 });
        setFeedback({
          type: 'error',
          text: `${imported.length} horário(s) adicionados, mas não foi possível consultar os professores por modalidade: ${linksError.message}`,
        });
        await loadAll();
        return;
      }
      teacherLinks = data || [];
    }

    const linkedTeacherIds = [...new Set(teacherLinks.map((link) => link.teacher_id).filter(Boolean))];
    let occupiedSchedules = [];
    if (linkedTeacherIds.length > 0) {
      const { data, error: schedulesError } = await supabase
        .from('schedules')
        .select('teacher_id, day_of_week, start_hour, modality_id')
        .in('teacher_id', linkedTeacherIds);

      if (schedulesError) {
        setCsvImporting(false);
        setCsvImportSummary({ added: imported.length, automatic: 0, confirmed: 0 });
        setFeedback({
          type: 'error',
          text: `${imported.length} horário(s) adicionados, mas não foi possível conferir conflitos: ${schedulesError.message}`,
        });
        await loadAll();
        return;
      }
      occupiedSchedules = data || [];
    }

    const isOccupied = (teacherId, schedule) => occupiedSchedules.some((existing) =>
      existing.teacher_id === teacherId &&
      existing.day_of_week === schedule.day_of_week &&
      existing.start_hour === schedule.start_hour
    );
    const pendingConflictLinks = [];
    let automaticallyLinked = 0;
    const linkErrors = [];

    for (const schedule of unassigned) {
      const modalityTeacherIds = new Set(
        teacherLinks
          .filter((link) => link.modality_id === schedule.modality_id)
          .map((link) => link.teacher_id)
      );
      const candidates = teachers.filter((teacher) =>
        modalityTeacherIds.has(teacher.id) && teacher.role !== 'secretaria'
      );
      const availableTeacher = candidates.find((teacher) => !isOccupied(teacher.id, schedule));

      if (availableTeacher) {
        const { data, error: updateError } = await supabase
          .from('schedules')
          .update({ teacher_id: availableTeacher.id })
          .eq('id', schedule.id)
          .is('teacher_id', null)
          .select('id')
          .maybeSingle();

        if (updateError) {
          linkErrors.push(`${availableTeacher.full_name}: ${updateError.message}`);
        } else if (data) {
          automaticallyLinked += 1;
          occupiedSchedules.push({
            teacher_id: availableTeacher.id,
            day_of_week: schedule.day_of_week,
            start_hour: schedule.start_hour,
            modality_id: schedule.modality_id,
          });
        }
      } else if (candidates.length > 0) {
        const teacher = candidates[0];
        const existing = occupiedSchedules.find((item) =>
          item.teacher_id === teacher.id &&
          item.day_of_week === schedule.day_of_week &&
          item.start_hour === schedule.start_hour
        );
        pendingConflictLinks.push({ schedule, teacher, existing });
      }
    }

    setCsvImporting(false);
    setCsvImportSummary({ added: imported.length, automatic: automaticallyLinked, confirmed: 0 });
    await loadAll();

    if (pendingConflictLinks.length > 0) {
      const conflicts = pendingConflictLinks.map(({ schedule, teacher, existing }) => {
        const day = DAYS_OF_WEEK.find((item) => item.value === schedule.day_of_week)?.label;
        const hour = VALID_SLOTS.find((item) => item.value === schedule.start_hour)?.label;
        const existingModality = modalities.find((item) => item.id === existing?.modality_id)?.name;
        const importedModality = modalities.find((item) => item.id === schedule.modality_id)?.name;
        return `${teacher.full_name}: ${day}, ${hour} já possui ${existingModality || 'outra aula'}; novo horário de ${importedModality || 'modalidade importada'}.`;
      });

      setPendingConfirmation({
        title: 'Conflito ao vincular professores',
        message: `Os horários foram adicionados sem professor. Há choque com aulas existentes: ${conflicts.join(' • ')} Deseja vincular mesmo assim?`,
        confirmLabel: 'Vincular mesmo assim',
        action: async () => {
          let confirmed = 0;
          const errors = [];
          for (const { schedule, teacher } of pendingConflictLinks) {
            const { data, error: updateError } = await supabase
              .from('schedules')
              .update({ teacher_id: teacher.id })
              .eq('id', schedule.id)
              .is('teacher_id', null)
              .select('id')
              .maybeSingle();
            if (updateError) errors.push(`${teacher.full_name}: ${updateError.message}`);
            else if (data) confirmed += 1;
          }

          setCsvImportSummary((current) => ({
            ...current,
            confirmed,
          }));
          setFeedback(errors.length > 0
            ? { type: 'error', text: `Vínculo confirmado para ${confirmed} horário(s), mas houve falhas: ${errors.join(' • ')}` }
            : { type: 'success', text: `Importação concluída: ${imported.length} horário(s) adicionados, ${automaticallyLinked} vinculados automaticamente e ${confirmed} vinculados após confirmação.` }
          );
          await loadAll();
        },
      });
    } else {
      setFeedback({
        type: linkErrors.length > 0 ? 'error' : 'success',
        text: linkErrors.length > 0
          ? `${imported.length} horário(s) adicionados; ${automaticallyLinked} vinculados automaticamente. Falhas: ${linkErrors.join(' • ')}`
          : `Importação concluída: ${imported.length} horário(s) adicionados, ${automaticallyLinked} vinculados automaticamente a professores.`,
      });
    }
  }

  async function handleImportCsv() {
    const validRows = csvPreview.filter((row) => row.payload).map((row) => row.payload);
    if (validRows.length === 0) return;

    const conflicts = [];
    const seenImportedSlots = new Map();
    validRows.forEach((row) => {
      if (!row.teacher_id) return;
      const teacher = teachers.find((item) => item.id === row.teacher_id);
      const day = DAYS_OF_WEEK.find((item) => item.value === row.day_of_week)?.label;
      const hour = VALID_SLOTS.find((item) => item.value === row.start_hour)?.label;
      const existing = schedules.filter((schedule) =>
        schedule.teacher_id === row.teacher_id &&
        schedule.day_of_week === row.day_of_week &&
        schedule.start_hour === row.start_hour
      );
      existing.forEach((schedule) => {
        const modality = schedule.modalities?.name || modalities.find((item) => item.id === schedule.modality_id)?.name;
        conflicts.push(`${teacher?.full_name || 'Professor'}: ${day}, ${hour} já possui ${modality || 'uma aula'}.`);
      });

      const slotKey = `${row.teacher_id}-${row.day_of_week}-${row.start_hour}`;
      if (seenImportedSlots.has(slotKey)) {
        conflicts.push(`${teacher?.full_name || 'Professor'}: ${day}, ${hour} aparece mais de uma vez neste CSV.`);
      } else {
        seenImportedSlots.set(slotKey, true);
      }
    });

    if (conflicts.length > 0) {
      setPendingConfirmation({
        title: 'Conflito de horários no CSV',
        message: `Há horários do mesmo professor que já estão ocupados ou repetidos no arquivo: ${Array.from(new Set(conflicts)).join(' • ')} Deseja importar mesmo assim?`,
        confirmLabel: 'Importar mesmo assim',
        action: () => insertCsvSchedules(validRows),
      });
      return;
    }

    await insertCsvSchedules(validRows);
  }

  // --- US04 & US05: Salvar/Editar Turma ---
  async function handleSaveSchedule(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    const payload = {
      teacher_id: schedTeacherId || null,
      modality_id: schedModalityId,
      day_of_week: Number(schedDay),
      start_hour: Number(schedHour),
      level: schedLevel,
    };

    const conflicts = schedules.filter((schedule) =>
      payload.teacher_id &&
      schedule.id !== editingSchedId &&
      schedule.teacher_id === payload.teacher_id &&
      schedule.day_of_week === payload.day_of_week &&
      schedule.start_hour === payload.start_hour
    );

    if (conflicts.length > 0) {
      const details = conflicts.map((schedule) => {
        const modality = schedule.modalities?.name || modalities.find((item) => item.id === schedule.modality_id)?.name;
        return `${modality || 'Modalidade não identificada'} (${schedule.level})`;
      }).join(', ');
      const day = DAYS_OF_WEEK.find((item) => item.value === payload.day_of_week)?.label;
      const hour = VALID_SLOTS.find((item) => item.value === payload.start_hour)?.label;

      setPendingConfirmation({
        title: 'Conflito de horários',
        message: `${details} já está(ão) marcada(s) para este professor em ${day}, ${hour}. Deseja cadastrar esta aula mesmo assim?`,
        confirmLabel: 'Cadastrar mesmo assim',
        action: () => saveSchedule(payload, editingSchedId),
      });
      return;
    }

    await saveSchedule(payload, editingSchedId);
  }

  async function saveSchedule(payload, editingId) {

    const query = editingId
      ? supabase.from('schedules').update(payload).eq('id', editingId)
      : supabase.from('schedules').insert(payload);

    const { error } = await query;

    if (error) {
      setFeedback({
        type: 'error',
        text:
          error.code === '23505'
            ? 'Não foi possível salvar: existe uma aula conflitante neste dia e horário.'
            : error.message,
      });
      return;
    }

    setFeedback({
      type: 'success',
      text: editingId ? 'Turma atualizada!' : 'Turma cadastrada com sucesso!',
    });
    setEditingSchedId(null);
    loadAll();
  }

  function startEditSchedule(s) {
    setEditingSchedId(s.id);
    setSchedTeacherId(s.teacher_id || '');
    setSchedModalityId(s.modality_id);
    setSchedDay(s.day_of_week);
    setSchedHour(s.start_hour);
    setSchedLevel(s.level);
  }

  function handleDeleteSchedule(id) {
    setDeleteSchedId(id);
  }

  async function confirmDeleteSchedule() {
    if (!deleteSchedId) return;
    setDeletingSched(true);
    await supabase.from('schedules').delete().eq('id', deleteSchedId);
    setDeletingSched(false);
    setDeleteSchedId(null);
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

    if (profRole === 'professor' && profModalityIds.length > 0) {
      const links = profModalityIds.map((modalityId) => ({
        teacher_id: authData.user.id,
        modality_id: modalityId,
      }));
      const { error: linkError } = await supabase.from('teacher_modalities').insert(links);
      if (linkError) {
        setFeedback({ type: 'error', text: `Usuário criado, mas erro ao atribuir modalidades: ${linkError.message}` });
        loadAll();
        return;
      }
    }

    setCreatedCreds(creds);
    setProfFullName('');
    setProfModalityIds([]);
    setFeedback({ type: 'success', text: 'Usuário cadastrado com sucesso!' });
    loadAll();
  }

  function startEditTeacher(teacher) {
    setEditingTeacher(teacher);
    setEditTeacherName(teacher.full_name || '');
    setEditTeacherBirthYear(teacher.birth_year || 1995);
    setEditTeacherRole(teacher.role || 'professor');
    const assigned = teacherModalities
      .filter((tm) => tm.teacher_id === teacher.id)
      .map((tm) => tm.modality_id);
    setEditTeacherModalityIds(assigned);
    setFeedback({ type: '', text: '' });
  }

  async function handleUpdateTeacher(e) {
    e.preventDefault();
    if (!editingTeacher) return;
    setFeedback({ type: '', text: '' });

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        full_name: editTeacherName.trim(),
        birth_year: Number(editTeacherBirthYear),
        role: editTeacherRole,
      })
      .eq('id', editingTeacher.id);

    if (updateError) {
      setFeedback({ type: 'error', text: `Erro ao atualizar perfil: ${updateError.message}` });
      return;
    }

    const currentIds = teacherModalities
      .filter((tm) => tm.teacher_id === editingTeacher.id)
      .map((tm) => tm.modality_id);
    const targetIds = editTeacherRole === 'professor' ? editTeacherModalityIds : [];

    const toAdd = targetIds.filter((id) => !currentIds.includes(id));
    const toRemove = currentIds.filter((id) => !targetIds.includes(id));

    if (toRemove.length > 0) {
      const { error: delError } = await supabase
        .from('teacher_modalities')
        .delete()
        .eq('teacher_id', editingTeacher.id)
        .in('modality_id', toRemove);
      if (delError) {
        setFeedback({ type: 'error', text: `Erro ao remover modalidades: ${delError.message}` });
        return;
      }
    }

    if (toAdd.length > 0) {
      const links = toAdd.map((modality_id) => ({ teacher_id: editingTeacher.id, modality_id }));
      requestTeacherModalityAssignment(links, null, finishTeacherUpdate);
      return;
    }

    finishTeacherUpdate();
  }

  function finishTeacherUpdate() {
    setEditingTeacher(null);
    setFeedback({ type: 'success', text: 'Dados do professor atualizados com sucesso!' });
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

  async function handleDeleteModality(modality) {
    setFeedback({ type: '', text: '' });
    const { data: linkedSchedules, error: schedulesError } = await supabase
      .from('schedules')
      .select('id')
      .eq('modality_id', modality.id)
      .limit(1);

    if (schedulesError) {
      setFeedback({ type: 'error', text: `Não foi possível verificar as turmas vinculadas: ${schedulesError.message}` });
      return;
    }

    if (linkedSchedules?.length > 0) {
      setFeedback({
        type: 'error',
        text: `A modalidade "${modality.name}" possui turmas vinculadas. Inative-a em vez de excluir para preservar a grade.`,
      });
      return;
    }

    setPendingConfirmation({
      title: 'Excluir modalidade',
      message: `Tem certeza que deseja excluir a modalidade "${modality.name}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir modalidade',
      action: async () => {
        const { error } = await supabase
          .from('modalities')
          .delete()
          .eq('id', modality.id);

        if (error) {
          setFeedback({ type: 'error', text: `Erro ao excluir modalidade: ${error.message}` });
          return;
        }

        setModalities((previous) => previous.filter((item) => item.id !== modality.id));
        setTeacherModalities((previous) => previous.filter((item) => item.modality_id !== modality.id));
        setFeedback({ type: 'success', text: `Modalidade "${modality.name}" excluída.` });
      },
    });
  }

  const filteredSchedules = schedules.filter((s) => {
    if (filterTeacher !== 'ALL' && s.teacher_id !== filterTeacher) return false;
    if (filterModality !== 'ALL' && s.modality_id !== filterModality) return false;
    if (filterDay !== 'ALL' && s.day_of_week !== Number(filterDay)) return false;
    return true;
  });

  function toggleSort(setSortConfig, key) {
    setSortConfig((current) => {
      if (current.key !== key) return { key, direction: 'asc' };
      if (current.direction === 'asc') return { key, direction: 'desc' };
      return { key: null, direction: null };
    });
  }

  const sortedSchedules = sortItems(filteredSchedules, scheduleSortConfig, (schedule, key) => {
    if (key === 'day_hour') return `${schedule.day_of_week}-${schedule.start_hour}`;
    if (key === 'modality') return schedule.modalities?.name || modalities.find((m) => m.id === schedule.modality_id)?.name;
    if (key === 'teacher') return schedule.profiles?.full_name || 'A definir';
    return schedule[key];
  });
  const sortedTeachers = sortItems(teachers, teacherSortConfig, (teacher, key) => {
    if (key === 'password') return generateCredentials(teacher.full_name, teacher.birth_year).defaultPassword;
    if (key === 'modalities') {
      return teacherModalities
        .filter((tm) => tm.teacher_id === teacher.id)
        .map((tm) => modalities.find((m) => m.id === tm.modality_id)?.name)
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base', numeric: true }))
        .join(', ');
    }
    return teacher[key];
  });
  const sortedModalities = sortItems(modalities, modalitySortConfig, (modality, key) =>
    key === 'status' ? (modality.active ? 'Ativa' : 'Inativa') : modality[key]
  );

  const morningCount = schedules.filter((s) => s.start_hour < 12).length;
  const nightCount = schedules.filter((s) => s.start_hour >= 17).length;

  return (
    <div className="min-h-[calc(100vh-4rem)] overflow-x-hidden bg-[#FAF8F5] text-neutral-900 selection:bg-[#C5A059] selection:text-black">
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
          <div className="flex flex-wrap sm:inline-flex bg-[#161616] p-1 rounded-md border border-[#C5A059]/40 gap-1">
            <button
              onClick={() => setActiveTab('schedules')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium transition ${activeTab === 'schedules'
                ? 'bg-[#C5A059] text-black font-semibold'
                : 'text-neutral-300 hover:text-white'
                }`}
            >
              <Calendar className="w-4 h-4" />
              Turmas & Horários
            </button>

            <button
              onClick={() => setActiveTab('modalities')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium transition ${activeTab === 'modalities'
                ? 'bg-[#C5A059] text-black font-semibold'
                : 'text-neutral-300 hover:text-white'
                }`}
            >
              <Palette className="w-4 h-4" />
              Modalidades
            </button>

            <button
              onClick={() => setActiveTab('teachers')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium transition ${activeTab === 'teachers'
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

        {/* ==================== ABA 1: TURMAS E HORÁRIOS (US04, US05, US06) ==================== */}
        {activeTab === 'schedules' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-8 lg:col-span-1">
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
                      className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                    >
                      <option value="">A definir</option>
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

              <section className="bg-white p-6 rounded-md border border-[#C5A059]/45 shadow-sm">
                <div className="mb-5 rounded-md border border-[#C5A059]/45 bg-[#FAF8F5] p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-2.5">
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7630]" />
                      <div>
                        <h3 className="text-sm font-semibold text-neutral-900">Importar horários por CSV</h3>
                        <p className="mt-0.5 text-xs text-neutral-600">
                          Colunas: dia_semana, horario_inicio, modalidade, nivel e professor (opcional). Aceita separador vírgula ou ponto e vírgula.
                        </p>
                      </div>
                    </div>
                    <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-md border border-[#C5A059]/70 bg-[#0A0A0A] px-3.5 py-2 text-xs font-semibold uppercase tracking-wide text-[#E5C585] transition hover:bg-[#1b1b1b]">
                      <Upload className="h-4 w-4" />
                      Selecionar CSV
                      <input
                        type="file"
                        accept=".csv,text/csv"
                        onChange={handleScheduleCsvChange}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {csvFileName && (
                    <p className="mt-3 text-xs text-neutral-600">Arquivo: <span className="font-medium text-neutral-800">{csvFileName}</span></p>
                  )}

                  {csvImportSummary && (
                    <p className="mt-3 rounded-md border border-[#C5A059]/35 bg-white px-3 py-2 text-xs text-neutral-700">
                      Importação: <strong>{csvImportSummary.added}</strong> horário(s) adicionados, <strong>{csvImportSummary.automatic}</strong> vinculados automaticamente
                      {csvImportSummary.confirmed > 0 && (
                        <span> e <strong>{csvImportSummary.confirmed}</strong> vinculados após confirmação</span>
                      )}.
                    </p>
                  )}

                  {csvPreview.length > 0 && (
                    <div className="mt-4 border-t border-[#C5A059]/30 pt-3">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-medium text-neutral-700">
                          Prévia: <span className="text-emerald-700">{csvPreview.filter((row) => row.payload).length} válida(s)</span>
                          {' / '}
                          <span className="text-rose-700">{csvPreview.filter((row) => !row.payload).length} inválida(s)</span>
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCsvPreview([]);
                              setCsvFileName('');
                              setCsvImportSummary(null);
                            }}
                            className="rounded px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-white hover:text-neutral-900"
                          >
                            Limpar prévia
                          </button>
                          <button
                            type="button"
                            onClick={handleImportCsv}
                            disabled={csvImporting || !csvPreview.some((row) => row.payload)}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#C5A059] px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-[#d6b36c] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Upload className="h-3.5 w-3.5" />
                            {csvImporting ? 'Importando...' : `Importar ${csvPreview.filter((row) => row.payload).length} válida(s)`}
                          </button>
                        </div>
                      </div>

                      <div className="max-h-64 overflow-auto rounded-md border border-neutral-200 bg-white">
                        <table className="w-full min-w-[680px] text-left text-xs">
                          <thead className="sticky top-0 bg-[#0A0A0A] text-[#E5C585]">
                            <tr>
                              <th className="px-2.5 py-2">Linha</th>
                              <th className="px-2.5 py-2">Dia</th>
                              <th className="px-2.5 py-2">Horário</th>
                              <th className="px-2.5 py-2">Modalidade</th>
                              <th className="px-2.5 py-2">Professor</th>
                              <th className="px-2.5 py-2">Nível</th>
                              <th className="px-2.5 py-2">Resultado</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100">
                            {csvPreview.map((row) => {
                              const dayLabel = row.payload
                                ? DAYS_OF_WEEK.find((day) => day.value === row.payload.day_of_week)?.label
                                : row.values.dia_semana;
                              const timeLabel = row.payload
                                ? VALID_SLOTS.find((slot) => slot.value === row.payload.start_hour)?.label
                                : row.values.horario_inicio;
                              const modalityLabel = row.payload
                                ? modalities.find((item) => item.id === row.payload.modality_id)?.name
                                : row.values.modalidade;
                              const teacherLabel = row.payload
                                ? (teachers.find((item) => item.id === row.payload.teacher_id)?.full_name || 'A definir')
                                : (row.values.professor || 'A definir');

                              return (
                                <tr key={row.line} className={row.payload ? '' : 'bg-rose-50/60'}>
                                  <td className="px-2.5 py-2 font-medium text-neutral-700">{row.line}</td>
                                  <td className="px-2.5 py-2">{dayLabel || '—'}</td>
                                  <td className="px-2.5 py-2">{timeLabel || '—'}</td>
                                  <td className="px-2.5 py-2">{modalityLabel || '—'}</td>
                                  <td className="px-2.5 py-2">{teacherLabel || 'A definir'}</td>
                                  <td className="px-2.5 py-2">{row.payload?.level || row.values.nivel || 'Não se aplica'}</td>
                                  <td className={`px-2.5 py-2 ${row.payload ? 'font-medium text-emerald-700' : 'text-rose-700'}`}>
                                    {row.payload ? 'Válida' : row.errors.join(' ')}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </div>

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
                      <th className="py-2.5 px-3"><SortButton label="Dia / Horário" sortKey="day_hour" sortConfig={scheduleSortConfig} onSort={(key) => toggleSort(setScheduleSortConfig, key)} /></th>
                      <th className="py-2.5 px-3"><SortButton label="Modalidade" sortKey="modality" sortConfig={scheduleSortConfig} onSort={(key) => toggleSort(setScheduleSortConfig, key)} /></th>
                      <th className="py-2.5 px-3"><SortButton label="Nível" sortKey="level" sortConfig={scheduleSortConfig} onSort={(key) => toggleSort(setScheduleSortConfig, key)} /></th>
                      <th className="py-2.5 px-3"><SortButton label="Professor" sortKey="teacher" sortConfig={scheduleSortConfig} onSort={(key) => toggleSort(setScheduleSortConfig, key)} /></th>
                      <th className="py-2.5 px-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {sortedSchedules.map((s) => {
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
                          </td>
                          <td className="py-3 px-3 text-neutral-600">{s.level}</td>
                          <td className="py-3 px-3 text-neutral-700">
                            {s.profiles?.full_name || 'A definir'}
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
                <div className="sm:col-span-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-neutral-500">Ordenar:</span>
                  <SortButton label="Nome" sortKey="name" sortConfig={modalitySortConfig} onSort={(key) => toggleSort(setModalitySortConfig, key)} className="text-neutral-700" />
                  <SortButton label="Status" sortKey="status" sortConfig={modalitySortConfig} onSort={(key) => toggleSort(setModalitySortConfig, key)} className="text-neutral-700" />
                  <SortButton label="Descrição" sortKey="description" sortConfig={modalitySortConfig} onSort={(key) => toggleSort(setModalitySortConfig, key)} className="text-neutral-700" />
                </div>
                {sortedModalities.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-md border border-[#C5A059]/45 bg-white flex items-start justify-between gap-3"
                    style={{ borderLeftWidth: '5px', borderLeftColor: m.color_hex }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-medium text-neutral-900">{m.name}</span>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${m.active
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

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditModality(m)}
                        className="p-1.5 text-neutral-600 hover:bg-[#FAF8F5] hover:text-[#9A7630] rounded-md transition"
                        title="Editar modalidade"
                        aria-label={`Editar ${m.name}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteModality(m)}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                        title="Excluir modalidade"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Excluir
                      </button>
                    </div>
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

                {profRole === 'professor' && (
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                      Modalidades Atribuídas
                    </label>
                    <ModalityMultiSelect
                      modalities={modalities}
                      selectedIds={profModalityIds}
                      onChange={setProfModalityIds}
                    />
                  </div>
                )}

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
                      <th className="py-2.5 px-3"><SortButton label="Nome Completo" sortKey="full_name" sortConfig={teacherSortConfig} onSort={(key) => toggleSort(setTeacherSortConfig, key)} /></th>
                      <th className="py-2.5 px-3"><SortButton label="Usuário (Login)" sortKey="username" sortConfig={teacherSortConfig} onSort={(key) => toggleSort(setTeacherSortConfig, key)} /></th>
                      <th className="py-2.5 px-3"><SortButton label="Senha Inicial" sortKey="password" sortConfig={teacherSortConfig} onSort={(key) => toggleSort(setTeacherSortConfig, key)} /></th>
                      <th className="py-2.5 px-3"><SortButton label="Perfil" sortKey="role" sortConfig={teacherSortConfig} onSort={(key) => toggleSort(setTeacherSortConfig, key)} /></th>
                      <th className="py-2.5 px-3"><SortButton label="Modalidades Atribuídas" sortKey="modalities" sortConfig={teacherSortConfig} onSort={(key) => toggleSort(setTeacherSortConfig, key)} /></th>
                      <th className="py-2.5 px-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {sortedTeachers.map((t) => {
                      const defaultPass = generateCredentials(t.full_name, t.birth_year).defaultPassword;
                      const assignedModalities = teacherModalities
                        .filter((tm) => tm.teacher_id === t.id)
                        .map((tm) => modalities.find((m) => m.id === tm.modality_id))
                        .filter(Boolean)
                        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base', numeric: true }));

                      return (
                        <tr key={t.id} className="hover:bg-[#FAF8F5]/70">
                          <td className="py-3 px-3 font-medium text-neutral-900">{t.full_name}</td>
                          <td className="py-3 px-3 font-mono text-xs text-neutral-700">{t.username}</td>
                          <td className="py-3 px-3 font-mono text-xs text-neutral-500">{defaultPass}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${t.role === 'secretaria'
                                ? 'bg-[#0A0A0A] text-[#E5C585]'
                                : 'bg-[#FAF8F5] border border-[#C5A059]/50 text-[#9A7630]'
                                }`}
                            >
                              {t.role === 'secretaria' ? 'Secretaria' : 'Professor'}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            {assignedModalities.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {assignedModalities.map((m) => (
                                  <span
                                    key={m.id}
                                    className="rounded-full bg-[#FAF8F5] border border-[#C5A059]/50 px-2.5 py-0.5 text-[11px] font-medium text-[#9A7630]"
                                  >
                                    {m.name}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs italic text-neutral-400">
                                Nenhuma modalidade atribuída
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => startEditTeacher(t)}
                              className="p-1.5 text-neutral-600 hover:bg-[#FAF8F5] hover:text-[#9A7630] rounded-md transition"
                              title="Editar professor"
                            >
                              <Pencil className="w-4 h-4" />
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
        {/* Modal de Edição de Professor */}
        {editingTeacher && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={() => setEditingTeacher(null)}
          >
            <div
              className="w-[95vw] max-w-lg max-h-[90vh] overflow-y-auto rounded-md border border-[#C5A059]/45 bg-white p-5 sm:p-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-serif text-xl font-normal text-neutral-900 mb-4">
                Editar Professor / Acesso
              </h3>

              <form onSubmit={handleUpdateTeacher} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Nome Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={editTeacherName}
                    onChange={(e) => setEditTeacherName(e.target.value)}
                    className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Ano de Nascimento
                    </label>
                    <input
                      type="number"
                      required
                      min={1940}
                      max={2015}
                      value={editTeacherBirthYear}
                      onChange={(e) => setEditTeacherBirthYear(e.target.value)}
                      className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Perfil de Acesso
                    </label>
                    <select
                      value={editTeacherRole}
                      onChange={(e) => setEditTeacherRole(e.target.value)}
                      className="w-full bg-white border border-neutral-300 rounded-md px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]"
                    >
                      <option value="professor">Professor</option>
                      <option value="secretaria">Secretaria (Admin)</option>
                    </select>
                  </div>
                </div>

                {editTeacherRole === 'professor' && (
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                      Modalidades Atribuídas
                    </label>
                    <ModalityMultiSelect
                      modalities={modalities}
                      selectedIds={editTeacherModalityIds}
                      onChange={setEditTeacherModalityIds}
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingTeacher(null)}
                    className="px-4 py-2 border border-neutral-300 hover:border-[#C5A059] rounded-md text-sm bg-white transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#C5A059] hover:bg-[#d6b36c] text-black font-semibold rounded-md text-sm transition"
                  >
                    Salvar Alterações
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        <ConfirmModal
          open={Boolean(pendingConfirmation)}
          title={pendingConfirmation?.title || ''}
          message={pendingConfirmation?.message || ''}
          confirmLabel={pendingConfirmation?.confirmLabel || 'Confirmar'}
          loading={confirmingAction}
          onConfirm={confirmPendingAction}
          onCancel={() => setPendingConfirmation(null)}
        />
        <ConfirmModal
          open={Boolean(deleteSchedId)}
          title="Excluir turma da grade"
          message="Tem certeza que deseja excluir esta turma da grade? Esta ação não pode ser desfeita."
          confirmLabel="Excluir turma"
          loading={deletingSched}
          onConfirm={confirmDeleteSchedule}
          onCancel={() => setDeleteSchedId(null)}
        />
      </main>
    </div>
  );
}
