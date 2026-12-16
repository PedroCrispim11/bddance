# Beth Dorça Dance — Portal Institucional e Gestão de Grade Horária

Aplicação web full-stack desenvolvida para a escola de dança **Beth Dorça Dance** (fundada em 1976 em Uberaba — MG), reunindo uma vitrine institucional com a identidade editorial da escola e um sistema completo de gestão de horários, modalidades e perfis de acesso

---

## Stack e Arquitetura

* **Front-end:** React + Vite + Tailwind CSS[cite: 1, 2]
* **Back-end, Banco de Dados e Autenticação:** Supabase (PostgreSQL, Auth e Row Level Security — RLS)[cite: 1, 2]
* **Hospedagem e CI/CD:** Vercel (deploy contínuo via GitHub)[cite: 1, 2]
* **Automação de Manutenção:** GitHub Actions (rotina periódica de leitura leve na API REST para evitar pausa por inatividade no plano gratuito do Supabase)

### Decisões Técnicas Relevantes

* **Autenticação por usuário (`nome.sobrenome`) sobre Supabase Auth:** Para atender ao fluxo operacional da escola sem exigir e-mails pessoais dos docentes, o formulário de login (`/login`) recebe apenas `nome.sobrenome` e converte internamente para um domínio institucional configurado em `src/lib/constants.js` (`@bddance.com`), evitando bloqueios de domínios `.local` no serviço de autenticação
* **Sincronização Bidirecional via Triggers no PostgreSQL:**
  * Ao atribuir uma turma na grade (`schedules`) a um professor, o banco vincula automaticamente a modalidade correspondente em `teacher_modalities`
  * Ao vincular uma modalidade a um professor em `teacher_modalities`, os horários daquela modalidade que ainda estavam como `"A definir"` (`teacher_id IS NULL`) são preenchidos automaticamente com o ID do docente
* **Segurança em Camadas (RLS + Variáveis de Ambiente):** Apenas a chave pública anônima (`VITE_SUPABASE_ANON_KEY`) é exposta no front-end; toda autorização de leitura, inserção, edição e exclusão é aplicada diretamente no PostgreSQL por meio de políticas de Row Level Security

---

## Perfis de Acesso (RBAC)

O controle de acesso é dividido em três níveis distintos[cite: 1]:

1. **Visualizador Público (Visitante / Aluno / Responsável):**
   * Acesso livre às rotas `/` (página institucional, modalidades, corpo docente e contato integrado ao WhatsApp) e `/grade` (grade semanal oficial) sem necessidade de cadastro ou login
   * Visualiza apenas informações públicas das aulas, sem acesso a controles administrativos ou dados internos[cite: 1].
2. **Professor (`/minhas-aulas`):**
   * Acesso autenticado individual (`role = 'professor'`)
   * Visualiza e gerencia exclusivamente suas próprias turmas e horários, restrito às modalidades previamente atribuídas pela secretaria em `teacher_modalities`
3. **Secretaria (`/secretaria`):**
   * Acesso administrativo completo (`role = 'secretaria'`)
   * Gerencia toda a grade horária da escola (incluindo criação de horários sem professor definido — `"A definir"`), cadastra e edita modalidades com cores de identificação e administra usuários e vínculos docentes

---

## Regras de Negócio

* **Blocos Fixos de 1 Hora (Slots Fechados):** A grade funciona de **Segunda-feira a Sábado** (`day_of_week` de `1` a `6`) com início restrito aos blocos fechados da manhã (`09:00`, `10:00`, `11:00`) e tarde/noite (`17:00`, `18:00`, `19:00`, `20:00`), dispensando preenchimento manual de horário de término e padronizando os turnos
* **Prevenção de Choque de Horário e Integridade:** O sistema valida conflitos para impedir que um mesmo professor seja alocado em duas turmas simultâneas no mesmo dia e bloco de 1 hora, além de suportar o nível padrão `'Livre'` quando não há subdivisão específica
* **Vínculo de Modalidades (`teacher_modalities`):** Professores iniciam sem modalidades atribuídas por padrão; a secretaria controla os vínculos por docente, garantindo que cada professor cadastre ou altere aulas apenas nas modalidades sob sua responsabilidade
* **Credenciais Padronizadas:** Novos usuários são cadastrados com login no formato `nome.sobrenome` (minúsculas e sem acentos) e senha inicial padrão, com suporte à flag `must_change_password` no perfil

---

## Estrutura do Projeto

```text
.
├── .github/
│   └── workflows/
│       └── keep-supabase-alive.yml   # Ping periódico para manter o banco ativo
├── public/                           # Logotipo e fotos institucionais
├── src/
│   ├── components/
│   │   ├── ConfirmModal.jsx          # Modal customizado de confirmação
│   │   └── Navbar.jsx                # Navegação responsiva
│   ├── lib/
│   │   ├── constants.js              # Domínio interno de auth e constantes
│   │   └── supabase.js               # Cliente Supabase via import.meta.env
│   ├── pages/
│   │   ├── Home.jsx                  # Vitrine institucional, equipe e contato
│   │   ├── Login.jsx                 # Autenticação por usuário e senha
│   │   ├── PublicSchedule.jsx        # Grade horária pública com filtros
│   │   ├── SecretaryDashboard.jsx    # Painel administrativo da secretaria
│   │   └── TeacherDashboard.jsx      # Painel de turmas do professor
│   ├── App.jsx                       # Definição de rotas
│   └── index.css                     # Estilos globais e Tailwind CSS
├── supabase/
│   └── schema.sql                    # Estrutura relacional, triggers e RLS
├── index.html
├── package.json
└── vercel.json

```

---

## Como Rodar Localmente (Sem Expor Credenciais)

### Pré-requisitos
* Node.js (v18+) e npm instalados
* Conta e projeto criado no [Supabase](https://supabase.com)

### Passo a passo

1. **Clone o repositório e instale as dependências:**
   ```bash
   git clone [https://github.com/PedroCrispim11/bddance.git](https://github.com/PedroCrispim11/bddance.git)
   cd bddance
   npm install
   ```[cite: 1, 2]

2. **Configure as variáveis de ambiente localmente:**
   Crie um arquivo `.env` na raiz do projeto (este arquivo está listado no `.gitignore` e **nunca** deve ser enviado ao Git)[cite: 1, 2]:
   ```env
   VITE_SUPABASE_URL=[https://seu-projeto.supabase.co](https://seu-projeto.supabase.co)
   VITE_SUPABASE_ANON_KEY=sua_chave_publica_anon_aqui
   ```[cite: 1, 2]
   > *Nota:* Utilize apenas a chave pública (`anon key`) no front-end. Nunca utilize `service_role` no código client-side

3. **Configure o banco de dados no Supabase:**
   * Acesse o **SQL Editor** do seu projeto no Supabase e execute o conteúdo de `supabase/schema.sql` para criar as tabelas (`profiles`, `modalities`, `teacher_modalities`, `rooms`, `schedules`), triggers e políticas RLS
   * Em **Authentication → Providers → Email**, ajuste a confirmação de e-mail conforme o ambiente para permitir login imediato de usuários cadastrados pela secretaria

4. **Inicie o ambiente de desenvolvimento:**
   ```bash
   npm run dev
   ```[cite: 1, 2]

5. **Valide o build de produção:**
   ```bash
   npm run build
   ```[cite: 1, 2]

---

## Deploy

O deploy é realizado na **Vercel** conectado à branch `main`, com as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` configuradas diretamente no painel **Settings → Environment Variables** da plataforma

---

## Autor

**Pedro Crispim** — Estudante de Engenharia da Computação (IFTM) e responsável pela idealização, arquitetura, desenvolvimento front-end/back-end

* **Papel no projeto:** Levantamento de regras de negócio com a escola, modelagem de dados e políticas de acesso (RLS) no Supabase, implementação da interface em React/Vite/Tailwind, automação de rotina de manutenção no GitHub Actions, configuração de deploy na Vercel

* **Links:** [LinkedIn](https://www.linkedin.com/in/pcrispim) • [GitHub](https://github.com/PedroCrispim11)