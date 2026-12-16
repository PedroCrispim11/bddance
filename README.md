
# Beth Dorça Dance — Sistema Institucional e Gestão de Horários

Aplicação web desenvolvida para a escola de dança **Beth Dorça Dance** (fundada em 1976 em Uberaba — MG), unindo uma página institucional com a identidade clássica e editorial da escola e um sistema de gestão de grade horária, modalidades e perfis de acesso.

---

## Principais Funcionalidades

* **Página Institucional (`/`):** Apresentação da escola desde 1976, indicadores gerais, navegação interativa por núcleos e modalidades, fundadora e direção, corpo docente com modal/gaveta de detalhes e turmas, equipe administrativa e de comunicação, seção de contato com envio direto para o WhatsApp e créditos no rodapé.
* **Grade Pública de Horários (`/grade`):** Consulta aberta ao público (sem necessidade de login) de Segunda a Sábado, com filtros por modalidade, dia da semana e turno.
* **Autenticação por Usuário e Senha (`/login`):** Acesso para perfis **Professor** e **Secretaria** utilizando usuário (`nome.sobrenome`) e senha inicial padrão, convertendo internamente para o domínio configurado em `src/lib/constants.js` (`bddance.com` para evitar bloqueio de `.local` no Auth).
* **Portal do Professor (`/minhas-aulas`):** Visualização e gerenciamento das turmas/horários do docente autenticado, respeitando as modalidades vinculadas em `teacher_modalities`.
* **Painel da Secretaria (`/secretaria`):** Gestão de turmas e horários (incluindo carga em lote, suporte a horários com professor `"A definir"` e indicadores de turno manhã/noite), cadastro e edição de modalidades com cores hexadecimais e gestão de usuários/equipe e atribuições de modalidades.

---

## Stack e Arquitetura

* **Front-end:** React + Vite + Tailwind CSS
* **Back-end, Banco de Dados e Auth:** Supabase (PostgreSQL, Autenticação e Row Level Security — RLS)
* **Hospedagem e Deploy:** Vercel (`vercel.json` e deploy contínuo a partir do repositório Git)
* **Ambiente local / assistentes:** WSL (Ubuntu), VS Code, Google Antigravity e Gemini CLI

---

## Estrutura de Pastas

```text
.
├── index.html
├── package.json
├── vercel.json
├── public/
│   ├── logo-bddance.png
│   ├── beth-dorca.jpg
│   ├── michelle-dorca.jpg
│   └── andrey-oliveira.jpeg
├── src/
│   ├── App.jsx
│   ├── index.css
│   ├── components/
│   │   ├── ConfirmModal.jsx
│   │   └── Navbar.jsx
│   ├── lib/
│   │   ├── constants.js
│   │   └── supabase.js
│   └── pages/
│       ├── Home.jsx
│       ├── Login.jsx
│       ├── PublicSchedule.jsx
│       ├── SecretaryDashboard.jsx
│       └── TeacherDashboard.jsx
└── supabase/
    └── schema.sql

```

---

## Banco de Dados (Supabase)

O arquivo `supabase/schema.sql` define a estrutura relacional e políticas de acesso:

* **`profiles`:** Perfis dos usuários (`id`, `username`, `full_name`, `birth_year`, `role` em `'professor' | 'secretaria'`, `active`, `must_change_password`, `created_at`).
* **`modalities`:** Modalidades cadastradas (`id`, `name`, `color_hex`, `description`, `active`, `created_at`).
* **`teacher_modalities`:** Vínculo entre professores (`teacher_id`) e modalidades (`modality_id`).
* **`rooms`:** Estrutura de salas de aula (`id`, `name`, `capacity`, `active`) prevista para evolução futura.
* **`schedules`:** Grade semanal (`id`, `teacher_id` opcional para `"A definir"`, `modality_id`, `room_id`, `day_of_week` de `1` a `6`, `start_hour` nos blocos de 1h da manhã e tarde/noite, `level` com padrão `'Livre'` quando não há nível específico, `active`, `created_at`).

---

## Como Rodar Localmente

1. **Instale as dependências:**
```bash
npm install

```


2. **Configure as variáveis de ambiente:**
Crie ou ajuste o arquivo `.env` na raiz do projeto (não versione credenciais reais):
```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_publica_anon

```


3. **Prepare o banco no Supabase:**
Execute o script `supabase/schema.sql` no **SQL Editor** do Supabase e configure o provedor de e-mail/senha conforme necessário para o ambiente.
4. **Inicie o servidor de desenvolvimento:**
```bash
npm run dev

```


5. **Valide o build de produção:**
```bash
npm run build

```



---

## Deploy na Vercel

1. Conecte o repositório na Vercel com a branch principal (`main`).
2. Cadastre em **Settings → Environment Variables** as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. Envie as alterações para a `main` (ou utilize o fluxo de commit/push após validar o build) para disparar o deploy.

---

## Identidade Visual e Créditos

* **Paleta:** Preto Obsidian (`#0A0A0A`), Dourado Champanhe (`#C5A059` / `#E5C585`) e fundo editorial claro (`#FAF8F5`).
* **Contato da escola:** R. Floriano Peixoto, 247 — São Benedito, Uberaba — MG | `(34) 99207-7117` | `@bethdorcadance`.
* **Desenvolvimento:** Pedro Crispim.

```

```