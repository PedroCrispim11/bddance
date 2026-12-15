# Sistema de Gestão de Horários — Beth Dorça Dance (BDDance)

Aplicação web em **React + Vite + Tailwind CSS + Supabase** cobrindo todas as histórias de usuário da V1:
- **Visualizador Comum (`/`):** Consulta pública da grade semanal (09h–12h e 17h–21h) com filtros por modalidade, dia e turno.
- **Professor (`/minhas-aulas`):** Cadastro, edição e exclusão dos próprios horários em blocos fixos de 1 hora, com bloqueio automático de conflito de horário do mesmo docente.
- **Secretaria (`/secretaria`):** Dashboard geral com filtros, gestão de todas as turmas, cadastro e edição de modalidades (com seletor de cor e status) e gerador de credenciais (`nome.sobrenome` + `@nomeano`).

## Como rodar localmente

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Crie um projeto gratuito no [Supabase](https://supabase.com), abra o **SQL Editor** e execute o conteúdo completo de `supabase/schema.sql`.
   *(Dica: Em Authentication -> Providers -> Email, desative a opção "Confirm email" para que os cadastros criados pela secretaria funcionem imediatamente).*

3. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

4. Para criar o primeiro usuário **Secretaria**, crie um usuário no painel Authentication do Supabase (ex: `secretaria.geral@bddance.local`) e insira o ID correspondente na tabela `profiles` com `role = 'secretaria'`.

5. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
