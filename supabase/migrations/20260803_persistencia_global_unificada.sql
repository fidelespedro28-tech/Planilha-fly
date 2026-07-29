-- ========================================================
-- SUPABASE MASTER MIGRATION: PERSISTÊNCIA GLOBAL UNIFICADA (20260803)
-- SELF-CONTAINED & IDEMPOTENT: Cria tabelas se não existirem + RLS + Triggers + Indexes
-- ========================================================

-- 1. CRIAR TABELAS CASO NÃO EXISTAM

-- PAGES
CREATE TABLE IF NOT EXISTS public.pages (
  id TEXT PRIMARY KEY,
  title TEXT DEFAULT 'Sem Título',
  icon TEXT DEFAULT '📄',
  type TEXT DEFAULT 'doc',
  parent_id TEXT REFERENCES public.pages(id) ON DELETE SET NULL,
  is_favorite BOOLEAN DEFAULT FALSE,
  is_trashed BOOLEAN DEFAULT FALSE,
  position BIGINT DEFAULT 0,
  content JSONB DEFAULT '{}'::jsonb,
  owner_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- BLOCKS
CREATE TABLE IF NOT EXISTS public.blocks (
  id TEXT PRIMARY KEY,
  page_id TEXT REFERENCES public.pages(id) ON DELETE CASCADE,
  type TEXT DEFAULT 'paragraph',
  content JSONB DEFAULT '{}'::jsonb,
  position INT DEFAULT 0,
  parent_id TEXT,
  owner_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- EVENTS (AGENDA & REUNIÕES)
CREATE TABLE IF NOT EXISTS public.events (
  id TEXT PRIMARY KEY,
  title TEXT DEFAULT 'Sem Título',
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  description TEXT,
  location TEXT,
  page_id TEXT REFERENCES public.pages(id) ON DELETE SET NULL,
  is_trashed BOOLEAN DEFAULT FALSE,
  owner_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- DATABASES
CREATE TABLE IF NOT EXISTS public.databases (
  id TEXT PRIMARY KEY,
  page_id TEXT REFERENCES public.pages(id) ON DELETE CASCADE,
  name TEXT DEFAULT 'Tabela de Dados',
  owner_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- DATABASE PROPERTIES
CREATE TABLE IF NOT EXISTS public.database_properties (
  id TEXT PRIMARY KEY,
  database_id TEXT REFERENCES public.databases(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  options JSONB DEFAULT '{}'::jsonb,
  position INT DEFAULT 0,
  owner_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- DATABASE ROWS (LANÇAMENTOS FINANCEIROS & PLANILHA)
CREATE TABLE IF NOT EXISTS public.database_rows (
  id TEXT PRIMARY KEY,
  database_id TEXT REFERENCES public.databases(id) ON DELETE CASCADE,
  properties JSONB DEFAULT '{}'::jsonb,
  position BIGINT DEFAULT 0,
  owner_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- DATABASE VIEWS
CREATE TABLE IF NOT EXISTS public.database_views (
  id TEXT PRIMARY KEY,
  database_id TEXT REFERENCES public.databases(id) ON DELETE CASCADE,
  name TEXT DEFAULT 'Tabela',
  type TEXT DEFAULT 'table',
  config JSONB DEFAULT '{}'::jsonb,
  position INT DEFAULT 0,
  owner_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- HABITS
CREATE TABLE IF NOT EXISTS public.habits (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT DEFAULT '🎯',
  frequency TEXT DEFAULT 'daily',
  owner_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- HABIT LOGS
CREATE TABLE IF NOT EXISTS public.habit_logs (
  id TEXT PRIMARY KEY,
  habit_id TEXT REFERENCES public.habits(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  completed BOOLEAN DEFAULT TRUE,
  owner_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(habit_id, date)
);

-- AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  table_name TEXT NOT NULL,
  action TEXT NOT NULL,
  row_id TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. GARANTIR COLUNAS DE RETROCOMPATIBILIDADE SE AS TABELAS JÁ EXISTIAM
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS is_trashed BOOLEAN DEFAULT FALSE;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS is_trashed BOOLEAN DEFAULT FALSE;
ALTER TABLE public.database_rows ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.databases ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.habit_logs ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);

-- 3. ÍNDICES DE DESEMPENHO E BUSCA
CREATE INDEX IF NOT EXISTS idx_events_owner_id ON public.events(owner_id);
CREATE INDEX IF NOT EXISTS idx_events_id_owner ON public.events(id, owner_id);
CREATE INDEX IF NOT EXISTS idx_pages_owner_trashed ON public.pages(owner_id, is_trashed);
CREATE INDEX IF NOT EXISTS idx_db_rows_owner ON public.database_rows(owner_id);
CREATE INDEX IF NOT EXISTS idx_habits_owner ON public.habits(owner_id);
CREATE INDEX IF NOT EXISTS idx_habit_logs_owner_date ON public.habit_logs(owner_id, date);

-- 4. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.databases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pages_owner_all" ON public.pages;
CREATE POLICY "pages_owner_all" ON public.pages FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "events_owner_all" ON public.events;
CREATE POLICY "events_owner_all" ON public.events FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "db_rows_owner_all" ON public.database_rows;
CREATE POLICY "db_rows_owner_all" ON public.database_rows FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "habits_owner_all" ON public.habits;
CREATE POLICY "habits_owner_all" ON public.habits FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "habit_logs_owner_all" ON public.habit_logs;
CREATE POLICY "habit_logs_owner_all" ON public.habit_logs FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "databases_owner_all" ON public.databases;
CREATE POLICY "databases_owner_all" ON public.databases FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "db_views_owner_all" ON public.database_views;
CREATE POLICY "db_views_owner_all" ON public.database_views FOR ALL USING (owner_id = auth.uid() OR owner_id IS NULL) WITH CHECK (owner_id = auth.uid() OR owner_id IS NULL);

-- 5. TRIGGER SERVER-SIDE DE TIMESTAMP AUTOMÁTICO
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$ 
BEGIN 
  NEW.updated_at = NOW(); 
  IF TG_OP = 'INSERT' THEN 
    NEW.created_at = NOW(); 
  END IF; 
  RETURN NEW; 
END; 
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_pages_updated ON public.pages;
CREATE TRIGGER trg_pages_updated BEFORE INSERT OR UPDATE ON public.pages FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_events_updated ON public.events; 
CREATE TRIGGER trg_events_updated BEFORE INSERT OR UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_habits_updated ON public.habits; 
CREATE TRIGGER trg_habits_updated BEFORE INSERT OR UPDATE ON public.habits FOR EACH ROW EXECUTE FUNCTION set_updated_at();
