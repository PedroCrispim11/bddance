-- ============================================================================
-- SCHEMA COMPLETO - GESTÃO DE HORÁRIOS BETH DORÇA DANCE / BDDANCE (V1 + GANCHO V2)
-- ============================================================================

-- 1. Tabela de Perfis (Professores e Secretaria)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL, -- formato: nome.sobrenome
  full_name TEXT NOT NULL,
  birth_year INT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('professor', 'secretaria')),
  active BOOLEAN DEFAULT TRUE,
  must_change_password BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabela de Modalidades (US12 - Gerenciada pela Secretaria)
CREATE TABLE IF NOT EXISTS public.modalities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  color_hex TEXT NOT NULL DEFAULT '#2563EB',
  description TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabela de Salas (Preparada para V2 - US07 a US09)
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  capacity INT,
  active BOOLEAN DEFAULT TRUE
);

-- 4. Tabela de Turmas / Grade Horária (US01 a US06, US10)
CREATE TABLE IF NOT EXISTS public.schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  modality_id UUID NOT NULL REFERENCES public.modalities(id) ON DELETE RESTRICT,
  room_id UUID REFERENCES public.rooms(id) ON DELETE SET NULL,
  
  -- Dia da semana: 1=Segunda ... 6=Sábado
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 1 AND 6),
  
  -- Premissa: Blocos fixos de 1h (09h-12h e 17h-21h)
  start_hour INT NOT NULL CHECK (start_hour IN (9, 10, 11, 17, 18, 19, 20)),
  
  level TEXT NOT NULL CHECK (level IN ('Baby Class', 'Iniciante', 'Intermediário', 'Avançado', 'Livre')),
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Trava nativa: impede o mesmo professor de cadastrar 2 aulas no mesmo dia e horário
  CONSTRAINT unique_teacher_slot UNIQUE (teacher_id, day_of_week, start_hour)
);

-- 5. Tabela de Modalidades Atribuídas por Professor
CREATE TABLE IF NOT EXISTS public.teacher_modalities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  modality_id UUID NOT NULL REFERENCES public.modalities(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_teacher_modality UNIQUE (teacher_id, modality_id)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) - PERMISSÕES POR PERFIL
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modalities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_modalities ENABLE ROW LEVEL SECURITY;

-- Função auxiliar para checar se o usuário logado é da secretaria
CREATE OR REPLACE FUNCTION public.is_secretaria()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'secretaria' AND active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- PROFILES: Leitura pública de nomes (para exibir na grade), escrita apenas Secretaria
CREATE POLICY "Perfis visíveis para consulta" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Secretaria gerencia perfis" ON public.profiles
  FOR ALL USING (public.is_secretaria());

-- MODALITIES: Leitura pública, criação/edição apenas Secretaria (US12)
CREATE POLICY "Modalidades visíveis para todos" ON public.modalities
  FOR SELECT USING (true);

CREATE POLICY "Secretaria gerencia modalidades" ON public.modalities
  FOR ALL USING (public.is_secretaria());

-- TEACHER_MODALITIES: Leitura para todos, gestão apenas Secretaria
CREATE POLICY "Modalidades de professores visiveis para todos" ON public.teacher_modalities
  FOR SELECT USING (true);

CREATE POLICY "Secretaria gerencia teacher_modalities" ON public.teacher_modalities
  FOR ALL USING (public.is_secretaria())
  WITH CHECK (public.is_secretaria());

-- SCHEDULES:
-- 1. Visualizador comum vê todas as aulas ativas (US10)
CREATE POLICY "Grade pública visível para todos" ON public.schedules
  FOR SELECT USING (active = true);

-- 2. Professor insere, edita e exclui apenas suas próprias aulas e modalidades atribuídas (US02, US03)
CREATE POLICY "Professor gerencia proprias aulas" ON public.schedules
  FOR ALL USING (
    auth.uid() = teacher_id
    AND EXISTS (
      SELECT 1 FROM public.teacher_modalities tm
      WHERE tm.teacher_id = auth.uid()
        AND tm.modality_id = schedules.modality_id
    )
  )
  WITH CHECK (
    auth.uid() = teacher_id
    AND EXISTS (
      SELECT 1 FROM public.teacher_modalities tm
      WHERE tm.teacher_id = auth.uid()
        AND tm.modality_id = schedules.modality_id
    )
  );

-- 3. Secretaria gerencia todas as aulas (US04, US05)
CREATE POLICY "Secretaria gerencia todas as aulas" ON public.schedules
  FOR ALL USING (public.is_secretaria());

-- ============================================================================
-- DADOS INICIAIS DE EXEMPLO (SEED)
-- ============================================================================
INSERT INTO public.modalities (name, color_hex, description) VALUES
  ('Ballet Clássico', '#E11D48', 'Técnica clássica, postura e musicalidade.'),
  ('Jazz Dance', '#2563EB', 'Expressão corporal, ritmo e coreografias dinâmicas.'),
  ('Danças Urbanas', '#7C3AED', 'Hip Hop, Street Dance e estilos urbanos.'),
  ('Baby Class', '#F59E0B', 'Iniciação lúdica à dança para crianças de 3 a 6 anos.'),
  ('Dança Contemporânea', '#059669', 'Exploração de movimento e consciência corporal.')
ON CONFLICT (name) DO NOTHING;
