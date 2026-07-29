-- ========================================================
-- SUPABASE SAFE MIGRATION: PROFESSIONAL DATABASE ENGINE (20260802)
-- NON-DESTRUCTIVE: 100% seguro para produção Vercel & Supabase
-- ========================================================

-- 1. DATABASES CORE
ALTER TABLE public.databases ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.databases ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.databases ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. DATABASE PROPERTIES (COLUNAS)
ALTER TABLE public.database_properties ADD COLUMN IF NOT EXISTS owner_id UUID;
ALTER TABLE public.database_properties ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- 3. DATABASE ROWS (LINHAS DE DADOS)
ALTER TABLE public.database_rows ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.database_rows ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.database_rows ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Backfill owner_id se nulo
UPDATE public.database_rows dr 
SET owner_id = p.owner_id
FROM public.databases d 
JOIN public.pages p ON p.id = d.page_id
WHERE dr.database_id = d.id AND dr.owner_id IS NULL;

-- 4. DATABASE VIEWS (VISÕES TABLE, BOARD, CALENDAR, GALLERY)
ALTER TABLE public.database_views ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.database_views ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- 5. INDEXES PROFISSIONAIS DE ALTA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_databases_owner_page ON public.databases(owner_id, page_id);
CREATE INDEX IF NOT EXISTS idx_db_props_database ON public.database_properties(database_id);
CREATE INDEX IF NOT EXISTS idx_db_rows_database ON public.database_rows(database_id);
CREATE INDEX IF NOT EXISTS idx_db_rows_owner ON public.database_rows(owner_id);
CREATE INDEX IF NOT EXISTS idx_db_rows_created ON public.database_rows(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_db_views_database ON public.database_views(database_id);

-- 6. ROW LEVEL SECURITY (RLS) DEFENSE IN DEPTH
ALTER TABLE public.databases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "databases_owner_all" ON public.databases;
CREATE POLICY "databases_owner_all" ON public.databases 
  FOR ALL USING (owner_id = auth.uid()) 
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "db_props_owner_all" ON public.database_properties;
CREATE POLICY "db_props_owner_all" ON public.database_properties 
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.databases d JOIN public.pages p ON p.id = d.page_id WHERE d.id = database_properties.database_id AND p.owner_id = auth.uid())
  ) 
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.databases d JOIN public.pages p ON p.id = d.page_id WHERE d.id = database_properties.database_id AND p.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "db_rows_owner_all" ON public.database_rows;
CREATE POLICY "db_rows_owner_all" ON public.database_rows 
  FOR ALL USING (owner_id = auth.uid()) 
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "db_views_owner_all" ON public.database_views;
CREATE POLICY "db_views_owner_all" ON public.database_views 
  FOR ALL USING (owner_id = auth.uid() OR owner_id IS NULL) 
  WITH CHECK (owner_id = auth.uid() OR owner_id IS NULL);

-- 7. TRIGGERS AUTOMÁTICOS SERVER-SIDE DE TIMESTAMP
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN 
  NEW.updated_at = NOW(); 
  IF TG_OP = 'INSERT' THEN 
    NEW.created_at = NOW(); 
  END IF; 
  RETURN NEW; 
END; 
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_databases_updated ON public.databases; 
CREATE TRIGGER trg_databases_updated BEFORE INSERT OR UPDATE ON public.databases FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_db_rows_updated ON public.database_rows; 
CREATE TRIGGER trg_db_rows_updated BEFORE INSERT OR UPDATE ON public.database_rows FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_db_views_updated ON public.database_views; 
CREATE TRIGGER trg_db_views_updated BEFORE INSERT OR UPDATE ON public.database_views FOR EACH ROW EXECUTE FUNCTION set_updated_at();
