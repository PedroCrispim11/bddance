import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Sparkles, MapPin, X } from 'lucide-react';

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
    classes: ['Lorem ipsum dolor', 'Consectetur adipiscing', 'Sed do eiusmod'],
  },
  {
    name: 'Andrey Oliveira',
    specialty: 'Ballet Clássico',
    bio: 'Andrey Oliveira é bailarino, professor e coreógrafo com atuação destacada na cena da dança em Uberaba (MG) e região. Atualmente integra o corpo docente da Beth Dorça Dance e possui trajetória marcada pela pesquisa do movimento, interpretação cênica e criação coreográfica, com passagens pelo elenco da Cia Estável Promodança (2023/2024) e trabalhos desenvolvidos junto à Companhia Balé Oficina. Paralelamente à carreira artística, é graduando em Ciências Biológicas pela Universidade Federal do Triângulo Mineiro (UFTM).',
    photo: '/andrey-oliveira.jpeg',
    classes: ['Lorem ipsum dolor', 'Consectetur adipiscing', 'Sed do eiusmod'],
  },
  {
    name: 'Edson Fernandes',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: ['Lorem ipsum dolor', 'Consectetur adipiscing', 'Sed do eiusmod'],
  },
  {
    name: 'Emerson Mariano',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: ['Lorem ipsum dolor', 'Consectetur adipiscing', 'Sed do eiusmod'],
  },
  {
    name: 'Helena Assis',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: ['Lorem ipsum dolor', 'Consectetur adipiscing', 'Sed do eiusmod'],
  },
  {
    name: 'Jennifer Hane',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: ['Lorem ipsum dolor', 'Consectetur adipiscing', 'Sed do eiusmod'],
  },
  {
    name: 'Will "Anne" Rodrigues',
    specialty: 'Lorem ipsum',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    photo: null,
    classes: ['Lorem ipsum dolor', 'Consectetur adipiscing', 'Sed do eiusmod'],
  },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState(MODALITIES_CATEGORIES[0].id);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const currentCategory =
    MODALITIES_CATEGORIES.find((cat) => cat.id === activeCategory) || MODALITIES_CATEGORIES[0];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-neutral-900 selection:bg-[#C5A059] selection:text-black">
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
            {FACULTY.map((teacher) => (
              <button
                key={teacher.name}
                type="button"
                onClick={() => setSelectedTeacher(teacher)}
                className="group rounded-md border border-[#C5A059]/45 bg-white px-5 py-3.5 text-center shadow-sm transition hover:border-[#C5A059] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
              >
                <span className="block text-sm font-medium text-neutral-800 group-hover:text-[#9A7630] transition-colors">
                  {teacher.name}
                </span>
                <span className="mt-1 block text-[11px] text-neutral-400 group-hover:text-[#9A7630]/80">
                  Ver perfil e turmas
                </span>
              </button>
            ))}
          </div>

          {/* Secretaria com menos destaque */}
          <div className="mt-8">
            <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-400">
              Secretaria
            </p>
            <div className="mx-auto grid max-w-lg grid-cols-1 sm:grid-cols-2 gap-3">
              {['Josy Leal', 'Luria Modesto'].map((name) => (
                <div
                  key={name}
                  className="rounded-md border border-neutral-200 bg-white/70 px-4 py-2.5 text-center text-xs font-medium text-neutral-500"
                >
                  {name}
                </div>
              ))}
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
              <div className="flex items-center gap-4">
                {selectedTeacher.photo ? (
                  <img
                    src={selectedTeacher.photo}
                    alt={selectedTeacher.name}
                    className="h-24 w-20 shrink-0 rounded-md object-cover object-top border border-[#C5A059]/50 shadow-sm"
                  />
                ) : (
                  <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-md border border-[#C5A059]/50 bg-[#0A0A0A] font-serif text-xl text-[#E5C585]">
                    {selectedTeacher.name
                      .split(' ')
                      .filter((p) => !p.startsWith('"'))
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join('')}
                  </div>
                )}
                <div>
                  <span className="inline-block rounded bg-[#FAF8F5] border border-[#C5A059]/50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#9A7630]">
                    {selectedTeacher.specialty}
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {selectedTeacher.bio}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#C5A059]/30 pt-5">
                <h4 className="font-serif text-base font-semibold text-neutral-900 mb-3">
                  Turmas sob responsabilidade
                </h4>
                <div className="space-y-2">
                  {selectedTeacher.classes.map((cls) => (
                    <div
                      key={cls}
                      className="rounded-md border border-[#C5A059]/45 bg-white px-4 py-2.5 text-sm font-medium text-neutral-800 shadow-sm"
                    >
                      {cls}
                    </div>
                  ))}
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