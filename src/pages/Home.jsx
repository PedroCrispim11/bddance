import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Sparkles, MapPin, X, Instagram, Phone } from 'lucide-react';
import { supabase } from '../lib/supabase';

const MODALITIES_CATEGORIES = [
  {
    id: 'ballet',
    title: 'Ballet & Clássico',
    items: [
      {
        name: 'Baby Class 1 & 2',
        desc: 'Iniciação lúdica à dança, musicalidade e coordenação motora para os primeiros passos.',
      },
      {
        name: 'Basic Class 1 & 2',
        desc: 'Transição estruturada para os fundamentos posturais e vocabulário básico do ballet.',
      },
      {
        name: 'Ballet Clássico Infantil',
        desc: 'Desenvolvimento técnico, disciplina artística e expressão corporal na infância.',
      },
      {
        name: 'Clássico Adulto (Iniciante, Intermediário e Geral)',
        desc: 'Turmas por nível para quem deseja iniciar ou aperfeiçoar a técnica clássica.',
      },
      {
        name: 'Clássico Avançado 1',
        desc: 'Aprimoramento técnico de alta precisão, giros, saltos e domínio cênico.',
      },
      {
        name: 'Clássico Pré-Ponta, Ponta & Ponta 2',
        desc: 'Fortalecimento específico e trabalho progressivo sobre sapatilhas de ponta.',
      },
      {
        name: 'Clássico de Repertório (Iniciante & Avançado)',
        desc: 'Estudo e interpretação de variações consagradas do repertório tradicional.',
      },
      {
        name: 'Ballet Fit',
        desc: 'Condicionamento físico, alongamento e tônus muscular inspirados na barra clássica.',
      },
    ],
  },
  {
    id: 'jazz',
    title: 'Jazz & Contemporâneo',
    items: [
      {
        name: 'Jazz Infantil & Juvenil',
        desc: 'Ritmo, dinamismo, flexibilidade e energia coreográfica adaptados a cada fase.',
      },
      {
        name: 'Jazz Adulto & Avançado',
        desc: 'Técnica apurada, projeção cênica e sequências coreográficas intensas.',
      },
      {
        name: 'Jazz Acrobático',
        desc: 'Integração entre a fluidez do jazz e elementos de solo e acrobacia.',
      },
      {
        name: 'Jazz Pop & Street Jazz',
        desc: 'Musicalidade vibrante com influências da cultura pop e danças urbanas.',
      },
      {
        name: 'Contemporâneo Iniciante & Avançado',
        desc: 'Pesquisa de movimento, trabalho de chão, peso, fluidez e expressividade.',
      },
    ],
  },
  {
    id: 'circo',
    title: 'Circo & Acrobacia',
    items: [
      {
        name: 'Circo Infantil',
        desc: 'Descoberta corporal segura com acrobacias de solo, equilíbrio e aparelhos.',
      },
      {
        name: 'Circo Iniciante & Intermediário',
        desc: 'Desenvolvimento de força, flexibilidade e técnica em modalidades aéreas e de solo.',
      },
      {
        name: 'Circo Adulto & Avançado',
        desc: 'Treinamento técnico e artístico de alto rendimento nas artes circenses.',
      },
      {
        name: 'Gym Acro & Gym Acro Infantil',
        desc: 'Acrobacias dinâmicas, saltos e controle corporal aplicados à dança e ginástica.',
      },
    ],
  },
  {
    id: 'urbanas',
    title: 'Danças Urbanas & Pop',
    items: [
      {
        name: 'K-Pop Intermediário & Adulto',
        desc: 'Coreografias oficiais, precisão rítmica, sincronia e performance de palco.',
      },
      {
        name: 'Pop Infantil',
        desc: 'Aulas dinâmicas e alegres com hits atuais para desenvolver ritmo e confiança.',
      },
      {
        name: 'Fit Dance',
        desc: 'Aula contagiante focada em gasto calórico, coordenação e diversão.',
      },
      {
        name: 'Stiletto',
        desc: 'Postura, equilíbrio, atitude e expressão cênica sobre o salto.',
      },
    ],
  },
  {
    id: 'culturais',
    title: 'Culturais & de Salão',
    items: [
      {
        name: 'Dança Flamenca',
        desc: 'Força expressiva, sapateado, braços e musicalidade tradicional espanhola.',
      },
      {
        name: 'Dança Havaiana',
        desc: 'Graciosidade, fluidez gestual e narrativa cultural polinésia.',
      },
      {
        name: 'Dança de Salão',
        desc: 'Condução, conexão a dois e domínio de ritmos clássicos e brasileiros.',
      },
    ],
  },
];

const FACULTY = [
  {
    name: 'Amanda Moraes',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: [],
  },
  {
    name: 'Andrey Oliveira',
    specialty: 'Ballet Clássico',
    bio: 'Andrey Oliveira é bailarino, professor e coreógrafo com atuação destacada na cena da dança em Uberaba (MG) e região. Atualmente integra o corpo docente da Beth Dorça Dance e possui trajetória marcada pela pesquisa do movimento, interpretação cênica e criação coreográfica, com passagens pelo elenco da Cia Estável Promodança (2023/2024) e trabalhos desenvolvidos junto à Companhia Balé Oficina. Paralelamente à carreira artística, é graduando em Ciências Biológicas pela Universidade Federal do Triângulo Mineiro (UFTM).',
    photo: null,
    classes: [],
  },
  {
    name: 'Edson Fernandes',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: [],
  },
  {
    name: 'Emerson Mariano',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: [],
  },
  {
    name: 'Helena Assis',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: [],
  },
  {
    name: 'Jennifer Hane',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: [],
  },
  {
    name: 'Will "Anne" Rodrigues',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: [],
  },
];

const STAFF = [
  {
    name: 'Josy Leal',
    role: 'Secretaria',
    description: 'Atendimento, matrículas e organização administrativa.',
  },
  {
    name: 'Luria Modesto',
    role: 'Secretaria',
    description: 'Gestão de turmas, rotinas da secretaria e suporte aos alunos.',
  },
  {
    name: 'Pedro Crispim',
    role: 'Design & Comunicação',
    description: 'Identidade visual, direção de arte, mídias digitais e divulgação.',
  },
];

function normalizeName(value) {
  return (value || '')
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/"/g, '')
    .trim()
    .toLowerCase();
}

function getDefaultTeacherPhoto(name) {
  const initials = (name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#0A0A0A"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#C5A059" font-family="serif" font-size="25">${initials}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}


export default function Home() {
  const [facultyList, setFacultyList] = useState(FACULTY);
  const [activeCategory, setActiveCategory] = useState(MODALITIES_CATEGORIES[0].id);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [contactName, setContactName] = useState('');
  const [contactNucleus, setContactNucleus] = useState(MODALITIES_CATEGORIES[0].title);
  const [contactAgeGroup, setContactAgeGroup] = useState('Infantil');
  const [contactMessage, setContactMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadFacultyClasses() {
      try {
        const [profilesRes, modalitiesRes, teacherModalitiesRes, schedulesRes] =
          await Promise.all([
            supabase.from('profiles').select('*'),
            supabase.from('modalities').select('id, name'),
            supabase.from('teacher_modalities').select('teacher_id, modality_id'),
            supabase
              .from('schedules')
              .select('teacher_id, modality_id')
              .not('teacher_id', 'is', null),
          ]);

        if (!isMounted) return;

        const modalityNameById = new Map();
        (modalitiesRes.data || []).forEach((mod) => {
          if (mod?.id && mod?.name) {
            modalityNameById.set(mod.id, mod.name.trim());
          }
        });

        // Mapeia teacher_id -> nome normalizado do professor em profiles
        const teacherIdToNormName = new Map();
        (profilesRes.data || []).forEach((prof) => {
          const displayName = prof.name || prof.full_name || prof.email || '';
          if (prof?.id && displayName) {
            teacherIdToNormName.set(prof.id, normalizeName(displayName));
          }
        });

        // Mapeia nome normalizado do professor -> Set de modalidades
        const classesByNormName = new Map();
        FACULTY.forEach((teacher) => {
          classesByNormName.set(normalizeName(teacher.name), new Set());
        });

        const addModalityForTeacher = (teacherId, modalityId) => {
          const modName = modalityNameById.get(modalityId);
          const normTeacherName = teacherIdToNormName.get(teacherId);
          if (!modName || !normTeacherName) return;

          if (!classesByNormName.has(normTeacherName)) {
            classesByNormName.set(normTeacherName, new Set());
          }
          classesByNormName.get(normTeacherName).add(modName);
        };

        (teacherModalitiesRes.data || []).forEach((row) => {
          addModalityForTeacher(row.teacher_id, row.modality_id);
        });

        (schedulesRes.data || []).forEach((row) => {
          addModalityForTeacher(row.teacher_id, row.modality_id);
        });

        const updatedFaculty = FACULTY.map((teacher) => {
          const set = classesByNormName.get(normalizeName(teacher.name));
          return {
            ...teacher,
            classes: set ? Array.from(set) : [],
          };
        });

        setFacultyList(updatedFaculty);
      } catch (err) {
        console.error('Erro ao carregar modalidades do corpo docente:', err);
      }
    }

    loadFacultyClasses();

    return () => {
      isMounted = false;
    };
  }, []);

  const currentCategory =
    MODALITIES_CATEGORIES.find((cat) => cat.id === activeCategory) || MODALITIES_CATEGORIES[0];

  function handleContactSubmit(e) {
    e.preventDefault();
    const lines = [
      'Olá! Gostaria de solicitar informações / agendar uma aula experimental na Beth Dorça Dance.',
      `Nome: ${contactName.trim()}`,
      `Núcleo de interesse: ${contactNucleus}`,
      `Faixa etária: ${contactAgeGroup}`,
      contactMessage.trim() ? `Mensagem: ${contactMessage.trim()}` : null,
    ].filter(Boolean);

    const url = `https://wa.me/5534992077117?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF8F5] text-neutral-900 selection:bg-[#C5A059] selection:text-black">
      {/* HERO CENTRALIZADO - PRETO OBSIDIAN & FEIXES DOURADOS */}
      <section className="relative overflow-hidden bg-[#0A0A0A] text-white">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 50% 0%, rgba(197, 160, 89, 0.24), transparent 60%), linear-gradient(125deg, rgba(197, 160, 89, 0.08) 0%, transparent 45%, rgba(197, 160, 89, 0.06) 100%)',
          }}
        />

        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-6 py-20 text-center lg:py-24">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D8B878]">
            <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
            <span>Desde 1976 • 50 Anos de Tradição e Arte</span>
          </div>

          <img
            src="/logo-bddance.png"
            alt="Beth Dorça Dance - Desde 1976"
            className="mt-8 h-auto w-56 sm:w-64 object-contain"
          />

          <h1 className="mt-8 font-serif text-3xl font-normal leading-[1.18] text-white sm:text-5xl">
            A técnica que sustenta a arte.
            <br />O movimento que transforma vidas.
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-neutral-300 sm:text-base">
            Formando bailarinos e apaixonados pela dança com rigor técnico e sensibilidade artística.
          </p>

          <div className="mt-9 flex flex-col items-center gap-3.5 sm:flex-row">
            <Link
              to="/grade"
              className="inline-flex items-center gap-2.5 rounded bg-[#C5A059] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-black shadow-lg shadow-[#C5A059]/15 transition-all hover:bg-[#d6b36c]"
            >
              <Calendar className="h-4 w-4" />
              <span>Consultar Grade de Horários</span>
            </Link>

            <a
              href="#modalidades"
              className="inline-flex items-center justify-center rounded border border-white/25 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-neutral-200 transition-colors hover:border-[#C5A059] hover:text-[#E5C585]"
            >
              Explorar Modalidades
            </a>
          </div>
        </div>
      </section>

      {/* FAIXA DE NÚMEROS EM CONTRASTE ESCURO */}
      <section className="border-y border-[#C5A059]/40 bg-[#121212] text-white">
        <div className="mx-auto max-w-5xl px-6 py-7">
          <div className="grid grid-cols-2 gap-6 text-center sm:grid-cols-4">
            <div>
              <p className="font-serif text-2xl text-[#E5C585] sm:text-3xl">1976</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                Fundação
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl text-[#E5C585] sm:text-3xl">40+</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                Turmas
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl text-[#E5C585] sm:text-3xl">5</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                Núcleos
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl text-[#E5C585] sm:text-3xl">Todas</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                As Idades
              </p>
            </div>
          </div>
        </div>
      </section>

      {/*MODALIDADES - FUNDO CLARO EDITORIAL */}
      <section id="modalidades" className="border-b border-[#C5A059]/25 bg-[#FAF8F5] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <h2 className="font-serif text-3xl uppercase tracking-[0.08em] text-neutral-900 sm:text-4xl">
              Modalidades
            </h2>
            <div className="mx-auto mt-4 h-px w-20 bg-[#C5A059]" />
          </div>

          {/* Barra de Abas */}
          <div className="mt-10 flex flex-wrap justify-center gap-2 border-b border-neutral-200 pb-4">
            {MODALITIES_CATEGORIES.map((category) => {
              const isActive = category.id === activeCategory;
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`rounded-sm px-4 py-2.5 text-xs font-semibold tracking-wide transition-all ${isActive
                    ? 'bg-[#C5A059] text-neutral-950 shadow-sm'
                    : 'text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-950'
                    }`}
                >
                  {category.title}
                </button>
              );
            })}
          </div>

          {/* Grid de Cards com Borda Dourada */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {currentCategory.items.map((item) => (
              <div
                key={item.name}
                className="rounded-md border border-[#C5A059]/45 bg-white p-6 shadow-sm transition-all hover:border-[#C5A059] hover:shadow-md"
              >
                <h3 className="font-serif text-lg font-semibold text-neutral-900">
                  {item.name}
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DIREÇÃO & CORPO DOCENTE */}
      <section id="equipe" className="bg-[#FAF8F5] py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center">
            <h2 className="font-serif text-3xl uppercase tracking-[0.08em] text-neutral-900 sm:text-4xl">
              Direção &amp; Professores
            </h2>
            <div className="mx-auto mt-4 h-px w-20 bg-[#C5A059]" />
          </div>

          {/* Fundadora & Direção */}
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="rounded-md border border-[#C5A059]/50 bg-white p-7 shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <img
                src="/beth-dorca.jpg"
                alt="Beth Dorça"
                className="h-36 w-28 shrink-0 rounded-md object-cover object-top border border-[#C5A059]/50 shadow-sm"
              />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7630]">
                  Fundadora
                </p>
                <h3 className="mt-1.5 font-serif text-2xl font-semibold text-neutral-900">
                  Beth Dorça
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  Pioneira do ensino do balé em Uberaba (MG) e referência na dança brasileira. Desde a fundação de sua escola em 1976 e a criação do projeto social Grupo Dorcinha, construiu um legado de 50 anos marcado pela excelência artística, pela formação de cidadãos e por uma história de amor à dança que inspira novas gerações.
                </p>
              </div>
            </div>

            <div className="rounded-md border border-[#C5A059]/50 bg-white p-7 shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <img
                src="/michelle-dorca.jpg"
                alt="Michelle Dorça"
                className="h-36 w-28 shrink-0 rounded-md object-cover object-top border border-[#C5A059]/50 shadow-sm"
              />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7630]">
                  Direção
                </p>
                <h3 className="mt-1.5 font-serif text-2xl font-semibold text-neutral-900">
                  Michelle Dorça
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  Bailarina, professora e Diretora Geral da Beth Dorça Dance. À frente da liderança artística e administrativa da escola, conduz a missão de preservar e renovar um legado de excelência na dança, formando gerações de bailarinos e assinando montagens que marcam a história cultural de Uberaba.
                </p>
              </div>
            </div>
          </div>

          {/* Divisão Direção / Corpo Docente */}
          <div className="my-10 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#C5A059]/30" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A7630]">
              Corpo Docente
            </span>
            <div className="h-px flex-1 bg-[#C5A059]/30" />
          </div>

          {/* Professores em colunas proporcionais */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {facultyList.map((teacher) => {
              const [firstName, ...surnameParts] = teacher.name.trim().split(/\s+/);
              const initials = teacher.name
                .trim()
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0])
                .join('')
                .toUpperCase();

              return (
                <button
                  key={teacher.name}
                  type="button"
                  onClick={() => setSelectedTeacher(teacher)}
                  className="group flex items-center gap-4 rounded-md border border-[#C5A059]/45 bg-white p-3.5 text-left shadow-sm transition hover:border-[#C5A059] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                >
                  <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-sm border border-[#C5A059]/50 bg-[#0A0A0A]">
                    <img
                      src={teacher.photo || getDefaultTeacherPhoto(teacher.name)}
                      alt={teacher.name}
                      className="h-full w-full object-cover object-top"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                        event.currentTarget.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                    <span className="absolute inset-0 hidden items-center justify-center font-serif text-lg font-semibold text-[#C5A059]">
                      {initials}
                    </span>
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-sm font-semibold uppercase leading-tight text-neutral-900 transition-colors group-hover:text-[#9A7630]">
                      {firstName}
                      <span className="block">{surnameParts.join(' ')}</span>
                    </span>
                    <span className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A7630]">
                      VER PERFIL E TURMAS
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* EQUIPE ADMINISTRATIVA & COMUNICAÇÃO */}
          <div className="mt-12 border-t border-[#C5A059]/30 pt-10">
            <p className="mb-6 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A7630]">
              Equipe Administrativa &amp; Comunicação
            </p>

            <div className="grid gap-5 sm:grid-cols-3">
              {STAFF.map((member) => (
                <div
                  key={member.name}
                  className="rounded-md border border-[#C5A059]/45 bg-white p-5 text-center shadow-sm transition-all hover:border-[#C5A059]"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A7630]">
                    {member.role}
                  </p>
                  <h4 className="mt-1 font-serif text-lg font-semibold text-neutral-900">
                    {member.name}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                    {member.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO CONTATO */}
      <section id="contato" className="border-t border-[#C5A059]/30 bg-[#FAF8F5] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A7630]">
              Atendimento &amp; Aula Experimental
            </p>
            <h2 className="mt-2 font-serif text-3xl text-neutral-900 sm:text-4xl">
              Entre em Contato
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              Tire suas dúvidas sobre turmas, horários e matrículas ou agende uma aula experimental diretamente pelo WhatsApp.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            {/* Informações Oficiais */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-md border border-[#C5A059]/45 bg-white p-6 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <Phone className="h-5 w-5 shrink-0 text-[#9A7630] mt-0.5" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7630]">
                      Telefone / WhatsApp
                    </p>
                    <a
                      href="https://wa.me/5534992077117"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-serif text-lg font-semibold text-neutral-900 hover:text-[#9A7630] transition-colors"
                    >
                      (34) 99207-7117
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-md border border-[#C5A059]/45 bg-white p-6 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <MapPin className="h-5 w-5 shrink-0 text-[#9A7630] mt-0.5" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7630]">
                      Endereço
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-700">
                      R. Floriano Peixoto, 247 - São Benedito, Uberaba
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-md border border-[#C5A059]/45 bg-white p-6 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <Instagram className="h-5 w-5 shrink-0 text-[#9A7630] mt-0.5" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7630]">
                      Instagram
                    </p>
                    <a
                      href="https://instagram.com/bethdorcadance"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-serif text-lg font-semibold text-neutral-900 hover:text-[#9A7630] transition-colors"
                    >
                      @bethdorcadance
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Formulário WhatsApp */}
            <div className="lg:col-span-7 rounded-md border border-[#C5A059]/45 bg-white p-7 shadow-sm">
              <h3 className="font-serif text-xl font-semibold text-neutral-900">
                Solicitar Informações ou Aula Experimental
              </h3>
              <p className="mt-1 text-xs text-neutral-500">
                Preencha os dados abaixo para iniciar seu atendimento no WhatsApp.
              </p>

              <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Seu nome"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Modalidade de Interesse
                    </label>
                    <select
                      value={contactNucleus}
                      onChange={(e) => setContactNucleus(e.target.value)}
                      className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                    >
                      {MODALITIES_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.title}>
                          {cat.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Nível
                    </label>
                    <select
                      value={contactAgeGroup}
                      onChange={(e) => setContactAgeGroup(e.target.value)}
                      className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                    >
                      <option value="Baby (3 a 5 anos)">Baby</option>
                      <option value="Infantil">Infantil</option>
                      <option value="Juvenil">Juvenil</option>
                      <option value="Adulto">Adulto</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Mensagem (opcional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Conte-nos sua disponibilidade de turno ou dúvida..."
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#C5A059] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#d6b36c]"
                >
                  <Phone className="h-4 w-4" />
                  <span>Enviar pelo WhatsApp</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* RODAPÉ CLÁSSICO */}
      <footer className="border-t border-[#C5A059]/40 bg-[#0A0A0A] py-10 text-neutral-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs sm:flex-row">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-[#C5A059]" />
            <span>Uberaba - MG • Beth Dorça Dance © Desde 1976</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/grade" className="text-neutral-300 hover:text-[#E5C585]">
              Grade de Horários
            </Link>
            <Link to="/login" className="text-neutral-300 hover:text-[#E5C585]">
              Área Restrita
            </Link>
          </div>
          <p className="text-center sm:text-right">
            Criado e idealizado por{' '}
            <a
              href="https://www.linkedin.com/in/pcrispim"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#C5A059] transition-colors hover:text-[#E5C585]"
            >
              Pedro Crispim
            </a>
          </p>
        </div>
      </footer>

      {/* GAVETA LATERAL DO PROFESSOR */}
      {selectedTeacher && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          onClick={() => setSelectedTeacher(null)}
        >
          <aside
            className="h-full w-full max-w-md overflow-y-auto bg-[#FAF8F5] border-l border-[#C5A059]/45 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#0A0A0A] px-6 py-5 text-white border-b border-[#C5A059]/40">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#D8B878]">
                  Corpo Docente
                </p>
                <h3 className="mt-1 font-serif text-xl font-normal text-white">
                  {selectedTeacher.name}

                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTeacher(null)}
                className="rounded-md p-2 text-neutral-300 hover:bg-white/10 hover:text-white transition"
                aria-label="Fechar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              <div className="flex flex-col items-center text-center space-y-5">
                <span className="inline-block rounded bg-[#FAF8F5] border border-[#C5A059]/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#9A7630]">
                  {selectedTeacher.specialty}
                </span>

                {selectedTeacher.photo ? (
                  <img
                    src={selectedTeacher.photo}
                    alt={selectedTeacher.name}
                    className="mx-auto h-36 w-28 rounded-md object-cover object-top border border-[#C5A059]/50 shadow-sm"
                  />
                ) : (
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#C5A059]/50 bg-[#0A0A0A] font-serif text-2xl text-[#E5C585] shadow-sm">
                    {selectedTeacher.name
                      .split(' ')
                      .filter((p) => !p.startsWith('"'))
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join('')}
                  </div>
                )}

                <p className="max-w-xl mx-auto text-sm leading-relaxed text-neutral-600">
                  {selectedTeacher.bio}
                </p>
              </div>

              <div className="border-t border-[#C5A059]/30 pt-5">
                <h4 className="font-serif text-base font-semibold text-neutral-900 mb-3">
                  Turmas sob responsabilidade
                </h4>
                <div className="space-y-2">
                  {selectedTeacher.classes?.length > 0 ? (
                    Array.from(new Set(selectedTeacher.classes)).map((cls) => (
                      <Link
                        key={cls}
                        to={`/grade?modalidade=${encodeURIComponent(cls)}`}
                        onClick={() => setSelectedTeacher(null)}
                        className="flex items-center justify-between rounded-md border border-[#C5A059]/45 bg-white px-4 py-2.5 text-sm font-medium text-neutral-800 shadow-sm transition hover:border-[#C5A059] hover:text-[#9A7630]"
                      >
                        <span>{cls}</span>
                        <span className="text-[11px] uppercase tracking-wider text-[#9A7630]">
                          Ver na grade
                        </span>
                      </Link>
                    ))
                  ) : (
                    <p className="rounded-md border border-dashed border-[#C5A059]/45 bg-white px-4 py-3 text-center text-xs text-neutral-500">
                      Nenhuma modalidade atribuída no momento.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-[#C5A059]/30 bg-white p-5">
              <Link
                to="/grade"
                onClick={() => setSelectedTeacher(null)}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#C5A059] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#d6b36c]"
              >
                <Calendar className="h-4 w-4" />
                <span>Ver horários na Grade Oficial</span>
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}