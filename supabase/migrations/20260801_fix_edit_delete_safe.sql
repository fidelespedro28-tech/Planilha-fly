-- ========================================================
-- SUPABASE SAFE MIGRATION: FIX EDIT & DELETE PERSISTENCE (20260801)
-- NON-DESTRUCTIVE: Sem DROP TABLE, DROP COLUMN ou DELETE. 100% seguro para produção.
-- ========================================================

-- 1. SAFE ADD COLUMNS (Garantir owner_id e is_trashed em todas as tabelas)
ALTER TABLE public.database_rows ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.blocks ADD COLUMN IF NOT EXISTS owner_id UUID;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS is_trashed BOOLEAN DEFAULT FALSE;

-- 2. SAFE BACKFILL OWNER_ID (Sincronizar dados antigos sem owner_id)
UPDATE public.database_rows dr 
SET owner_id = p.owner_id
FROM public.databases d 
JOIN public.pages p ON p.id = d.page_id
WHERE dr.database_id = d.id AND dr.owner_id IS NULL;

UPDATE public.events e 
SET owner_id = p.owner_id
FROM public.pages p 
WHERE e.page_id = p.id AND e.owner_id IS NULL;

-- 3. SAFE INDEXES PARA ALTA PERFORMANCE DE UPDATE E DELETE
CREATE INDEX IF NOT EXISTS idx_pages_owner_id ON public.pages(owner_id);
CREATE INDEX IF NOT EXISTS idx_pages_id_owner ON public.pages(id, owner_id);
CREATE INDEX IF NOT EXISTS idx_events_owner_id ON public.events(owner_id);
CREATE INDEX IF NOT EXISTS idx_database_rows_owner ON public.database_rows(owner_id);
CREATE INDEX IF NOT EXISTS idx_blocks_page_id ON public.blocks(page_id);

-- 4. REFORÇO DE RLS POLICIES PARA UPDATE E DELETE
DROP POLICY IF EXISTS "pages_owner_all" ON public.pages;
CREATE POLICY "pages_owner_all" ON public.pages 
  FOR ALL USING (owner_id = auth.uid()) 
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "events_owner_all" ON public.events;
CREATE POLICY "events_owner_all" ON public.events 
  FOR ALL USING (owner_id = auth.uid()) 
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "db_rows_owner_all" ON public.database_rows;
CREATE POLICY "db_rows_owner_all" ON public.database_rows 
  FOR ALL USING (owner_id = auth.uid()) 
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "blocks_owner_via_page" ON public.blocks;
CREATE POLICY "blocks_owner_via_page" ON public.blocks 
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.pages WHERE pages.id = blocks.page_id AND pages.owner_id = auth.uid())
  ) 
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.pages WHERE pages.id = blocks.page_id AND pages.owner_id = auth.uid())
  );
