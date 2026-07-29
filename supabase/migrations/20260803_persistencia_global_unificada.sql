-- ========================================================
-- SUPABASE SAFE MIGRATION: PERSISTÊNCIA GLOBAL UNIFICADA (20260803)
-- NON-DESTRUCTIVE: 100% seguro para produção Vercel & Supabase
-- ========================================================

-- 1. GARANTIR COLUNA OWNER_ID NAS TABELAS PRINCIPAIS
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.database_rows ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.databases ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.habit_logs ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS is_trashed BOOLEAN DEFAULT FALSE;

-- 2. BACKFILL DE DADOS SEM OWNER_ID
UPDATE public.events 
SET owner_id = p.owner_id 
FROM public.pages p 
WHERE events.page_id = p.id AND events.owner_id IS NULL;

UPDATE public.database_rows dr 
SET owner_id = p.owner_id 
FROM public.databases d 
JOIN public.pages p ON p.id = d.page_id 
WHERE dr.database_id = d.id AND dr.owner_id IS NULL;

-- 3. ÍNDICES DE PERFORMANCE DE BUSCA E EXCLUSÃO
CREATE INDEX IF NOT EXISTS idx_events_owner_id ON public.events(owner_id);
CREATE INDEX IF NOT EXISTS idx_events_id_owner ON public.events(id, owner_id);
CREATE INDEX IF NOT EXISTS idx_pages_owner_trashed ON public.pages(owner_id, is_trashed);
CREATE INDEX IF NOT EXISTS idx_db_rows_owner ON public.database_rows(owner_id);
CREATE INDEX IF NOT EXISTS idx_habits_owner ON public.habits(owner_id);
CREATE INDEX IF NOT EXISTS idx_habit_logs_owner_date ON public.habit_logs(owner_id, date);

-- 4. ATIVAÇÃO DE RLS COMPLETO
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "events_owner_all" ON public.events;
CREATE POLICY "events_owner_all" ON public.events 
  FOR ALL USING (owner_id = auth.uid()) 
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "habits_owner_all" ON public.habits;
CREATE POLICY "habits_owner_all" ON public.habits 
  FOR ALL USING (owner_id = auth.uid()) 
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "habit_logs_owner_all" ON public.habit_logs;
CREATE POLICY "habit_logs_owner_all" ON public.habit_logs 
  FOR ALL USING (owner_id = auth.uid()) 
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "pages_owner_all" ON public.pages;
CREATE POLICY "pages_owner_all" ON public.pages 
  FOR ALL USING (owner_id = auth.uid()) 
  WITH CHECK (owner_id = auth.uid());

-- 5. TRIGGER SERVER-SIDE DE TIMESTAMP
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$ 
BEGIN 
  NEW.updated_at = NOW(); 
  IF TG_OP = 'INSERT' THEN 
    NEW.created_at = NOW(); 
  END IF; 
  RETURN NEW; 
END; 
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_events_updated ON public.events; 
CREATE TRIGGER trg_events_updated BEFORE INSERT OR UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_habits_updated ON public.habits; 
CREATE TRIGGER trg_habits_updated BEFORE INSERT OR UPDATE ON public.habits FOR EACH ROW EXECUTE FUNCTION set_updated_at();
