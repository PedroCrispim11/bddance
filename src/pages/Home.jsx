import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ArrowRight,
  Sparkles,
  Award,
  Users,
  Clock,
  MapPin,
  Instagram,
  Phone,
  ChevronRight,
} from 'lucide-react';

const MODALITIES_CATEGORIES = [
  {
    id: 'ballet',
    title: 'Ballet & Clássico',
    subtitle: 'Técnica, postura, musicalidade e formação completa da iniciação às pontas.',
    accent: '#C5A059',
    items: [
      'Baby Class, Baby Class 1 e 2',
      'Basic Class 1 e 2',
      'Ballet Clássico Infantil',
      'Clássico Adulto (Iniciante, Intermediário e Geral)',
      'Clássico Avançado 1',
      'Clássico Pré-Ponta, Ponta e Ponta 2',
      'Clássico de Repertório (Iniciante e Avançado)',
      'Ballet Fit',
    ],
  },
  {
    id: 'jazz',
    title: 'Jazz & Contemporâneo',
    subtitle: 'Expressividade, dinamismo coreográfico, fluidez e consciência corporal.',
    accent: '#9F7AEA',
    items: [
      'Jazz Infantil e Jazz Juvenil',
      'Jazz Adulto e Jazz Avançado',
      'Jazz Acrobático',
      'Jazz Pop e Street Jazz',
      'Contemporâneo Iniciante',
      'Contemporâneo Avançado',
    ],
  },
  {
    id: 'circo',
    title: 'Circo & Acrobacia',
    subtitle: 'Força, flexibilidade, superação e domínio aéreo e de solo com segurança.',
    accent: '#ED8936',
    items: [
      'Circo Geral e Circo Infantil',
      'Circo Iniciante e Intermediário',
      'Circo Adulto e Avançado',
      'Gym Acro',
      'Gym Acro Infantil',
    ],
  },
  {
    id: 'urbanas',
    title: 'Danças Urbanas & Pop',
    subtitle: 'Energia, ritmo, presença cênica e estilos contemporâneos de palco.',
    accent: '#38B2AC',
    items: [
      'K-Pop Intermediário',
      'K-Pop Adulto',
      'Pop Infantil',
      'Fit Dance',
      'Stiletto',
    ],
  },
  {
    id: 'culturais',
    title: 'Culturais & de Salão',
    subtitle: 'Tradição, conexão a dois e riqueza rítmica de diferentes culturas.',
    accent: '#E53E3E',
    items: [
      'Dança Flamenca',
      'Dança Havaiana',
      'Dança de Salão',
    ],
  },
];

const FACULTY = [
  'Amanda Moraes',
  'Andrey Oliveira',
  'Edson Fernandes',
  'Emerson Mariano',
  'Helena Assis',
  'Jennifer Hane',
  'Will "Anne" Rodrigues',
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState(MODALITIES_CATEGORIES[0].id);
  const currentCategory =
    MODALITIES_CATEGORIES.find((cat) => cat.id === activeCategory) || MODALITIES_CATEGORIES[0];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 selection:bg-[#C5A059] selection:text-black">
      {/* HERO SECTION - CLÁSSICO, SÉRIO E DINÂMICO */}
      <section className="relative overflow-hidden bg-[#0A0A0A] text-white">
        {/* Textura sutil de iluminação de palco */}
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 75% 25%, rgba(197, 160, 89, 0.28), transparent 45%), radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.08), transparent 40%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Coluna de Texto */}
            <div className="lg:col-span-7 space-y-8">
              <div className="inline-flex items-center gap-2.5 border border-[#C5A059]/40 bg-[#C5A059]/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-[#E5C585]">
                <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>Desde 1976 • Meio Século de Excelência</span>
              </div>

              <h1 className="font-serif text-4xl font-normal leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
                A técnica que sustenta a arte. O movimento que transforma vidas.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">
                Há cinco décadas formando bailarinos, artistas e apaixonados pela dança com rigor técnico, acolhimento e espetáculos que marcam gerações.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/grade"
                  className="inline-flex items-center gap-2.5 bg-[#C5A059] px-7 py-4 text-sm font-semibold uppercase tracking-widest text-black transition-all hover:bg-[#d6b36c] hover:shadow-lg hover:shadow-[#C5A059]/20"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Consultar Grade de Horários</span>
                </Link>

                <a
                  href="#modalidades"
                  className="inline-flex items-center gap-2 border border-white/25 px-7 py-4 text-sm font-medium uppercase tracking-widest text-white transition-colors hover:border-[#C5A059] hover:text-[#E5C585]"
                >
                  <span>Explorar Modalidades</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Coluna da Marca Oficial */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative flex flex-col items-center border border-white/10 bg-black/60 p-8 sm:p-10 backdrop-blur-sm">
                <div className="absolute -top-px left-8 right-8 h-px bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />
                <img
                  src="/logo-bddance.png"
                  alt="Beth Dorça Dance - Desde 1976"
                  className="h-auto w-64 sm:w-72 object-contain"
                />
                <div className="mt-6 w-full border-t border-white/10 pt-4 text-center">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-neutral-400">
                    Tradição • Técnica • Expressão
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAIXA DE CREDENCIAIS / NÚMEROS */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="border-l-2 border-[#C5A059] pl-4">
              <p className="font-serif text-3xl font-semibold text-neutral-950">1976</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-neutral-500">
                Ano de Fundação
              </p>
            </div>
            <div className="border-l-2 border-[#C5A059] pl-4">
              <p className="font-serif text-3xl font-semibold text-neutral-950">40+</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-neutral-500">
                Turmas e Níveis
              </p>
            </div>
            <div className="border-l-2 border-[#C5A059] pl-4">
              <p className="font-serif text-3xl font-semibold text-neutral-950">5 Núcleos</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-neutral-500">
                Do Clássico ao Circo
              </p>
            </div>
            <div className="border-l-2 border-[#C5A059] pl-4">
              <p className="font-serif text-3xl font-semibold text-neutral-950">Todas as Idades</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-neutral-500">
                Baby Class ao Adulto
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO SOBRE / LEGADO */}
      <section id="sobre" className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7630]">
              Nossa História
            </p>
            <h2 className="mt-3 font-serif text-3xl leading-tight text-neutral-950 sm:text-4xl">
              Uma referência construída passo a passo desde 1976.
            </h2>
            <div className="mt-6 h-0.5 w-16 bg-[#C5A059]" />
          </div>

          <div className="lg:col-span-7 space-y-5 text-base leading-relaxed text-neutral-600">
            <p>
              Fundada por <strong className="font-semibold text-neutral-900">Beth Dorça</strong> e hoje conduzida sob a direção de{' '}
              <strong className="font-semibold text-neutral-900">Michelle Dorça</strong>, a escola nasceu com o compromisso de unir disciplina clássica, sensibilidade artística e evolução constante.
            </p>
            <p>
              Ao longo de cinco décadas, acompanhamos cada fase do desenvolvimento de nossos alunos — desde os primeiros passos lúdicos no <em>Baby Class</em> até o aprimoramento técnico nas pontas, no jazz, no contemporâneo, nas acrobacias circenses e nas danças urbanas e culturais.
            </p>
          </div>
        </div>
      </section>

      {/* SEÇÃO INTERATIVA DE MODALIDADES */}
      <section id="modalidades" className="bg-[#0F0F0F] py-20 text-white lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C5A059]">
                Grade Curricular
              </p>
              <h2 className="mt-3 font-serif text-3xl text-white sm:text-4xl">
                Núcleos e Modalidades
              </h2>
            </div>
            <Link
              to="/grade"
              className="inline-flex items-center gap-2 text-sm font-medium uppercase tracking-widest text-[#E5C585] transition-colors hover:text-white"
            >
              <span>Ver dias e horários completos</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Abas de Categorias */}
          <div className="mt-8 flex flex-wrap gap-2">
            {MODALITIES_CATEGORIES.map((category) => {
              const isActive = category.id === activeCategory;
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-5 py-3 text-xs font-semibold uppercase tracking-widest transition-all ${
                    isActive
                      ? 'bg-[#C5A059] text-black'
                      : 'border border-white/15 bg-white/5 text-neutral-300 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {category.title}
                </button>
              );
            })}
          </div>

          {/* Painel da Categoria Selecionada */}
          <div className="mt-8 border border-white/10 bg-[#161616] p-8 sm:p-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: currentCategory.accent }}
                />
                <h3 className="font-serif text-2xl text-white sm:text-3xl">
                  {currentCategory.title}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-neutral-400 sm:text-base">
                {currentCategory.subtitle}
              </p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {currentCategory.items.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between border border-white/10 bg-black/40 px-4 py-3.5 text-sm text-neutral-200 transition-colors hover:border-[#C5A059]/50"
                >
                  <span>{item}</span>
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: currentCategory.accent }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DIREÇÃO & EQUIPE DOCENTE */}
      <section id="equipe" className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7630]">
            Liderança & Corpo Docente
          </p>
          <h2 className="mt-3 font-serif text-3xl text-neutral-950 sm:text-4xl">
            Quem conduz a nossa sala de aula
          </h2>
        </div>

        {/* Cards de Direção e Fundação */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="border border-neutral-200 bg-white p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9A7630]">
              Fundadora
            </p>
            <h3 className="mt-2 font-serif text-2xl text-neutral-950">Beth Dorça</h3>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              Idealizadora da escola em 1976, referência na formação artística e na difusão da cultura da dança na região.
            </p>
          </div>

          <div className="border border-neutral-200 bg-white p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9A7630]">
              Direção
            </p>
            <h3 className="mt-2 font-serif text-2xl text-neutral-950">Michelle Dorça</h3>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              À frente da direção artística e pedagógica, unindo o legado clássico à renovação técnica e cênica da escola.
            </p>
          </div>
        </div>

        {/* Lista de Professores */}
        <div className="mt-8 border border-neutral-200 bg-white p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-neutral-100 pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-[#9A7630]" />
              <h3 className="font-serif text-xl text-neutral-950">Corpo Docente</h3>
            </div>
            <p className="text-xs uppercase tracking-widest text-neutral-400">
              Secretaria: Josy Leal • Luria Modesto
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {FACULTY.map((teacher) => (
              <div
                key={teacher}
                className="border-l-2 border-[#C5A059] bg-[#FAF9F6] px-4 py-3 text-sm font-medium text-neutral-800"
              >
                {teacher}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL + CONTATO */}
      <section className="bg-[#0A0A0A] text-white">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">
          <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 pb-14 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="font-serif text-3xl text-white sm:text-4xl">
                Encontre o horário ideal para a sua turma.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-400 sm:text-base">
                Acesse nossa grade oficial atualizada em tempo real com turnos da manhã e noite, modalidades e professores.
              </p>
            </div>
            <Link
              to="/grade"
              className="inline-flex items-center gap-3 bg-[#C5A059] px-8 py-4 text-sm font-semibold uppercase tracking-widest text-black transition-all hover:bg-[#d6b36c]"
            >
              <Clock className="h-4 w-4" />
              <span>Abrir Grade Oficial</span>
            </Link>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-6 text-xs text-neutral-400 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Award className="h-4 w-4 text-[#C5A059]" />
              <span>Beth Dorça Dance • Tradição em Dança desde 1976</span>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#C5A059]" />
                Uberaba, MG
              </span>
              <Link to="/login" className="text-neutral-300 underline-offset-4 hover:underline">
                Acesso Equipe / Secretaria
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}