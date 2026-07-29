-- ========================================================
-- SUPABASE MIGRATION: FIX RLS & PERSISTENCE SECURITY (20260730)
-- ========================================================

-- 1. Ensure RLS is enabled for all core tables
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.databases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;

-- 2. Drop legacy restrictive policies to prevent silent insert blocks
DROP POLICY IF EXISTS "Users access own pages" ON public.pages;
DROP POLICY IF EXISTS "Users access own blocks" ON public.blocks;
DROP POLICY IF EXISTS "blocks_owner_via_page" ON public.blocks;
DROP POLICY IF EXISTS "Users access own events" ON public.events;
DROP POLICY IF EXISTS "Users access own db rows" ON public.database_rows;
DROP POLICY IF EXISTS "Users access own habits" ON public.habits;
DROP POLICY IF EXISTS "Users access own habit logs" ON public.habit_logs;

-- 3. Create robust RLS Policies for Pages
CREATE POLICY "pages_owner_all" ON public.pages
  FOR ALL USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- 4. Create robust RLS Policies for Blocks (via Page Owner)
CREATE POLICY "blocks_owner_via_page" ON public.blocks
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.pages
      WHERE pages.id = blocks.page_id AND pages.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.pages
      WHERE pages.id = blocks.page_id AND pages.owner_id = auth.uid()
    )
  );

-- 5. Create robust RLS Policies for Events
CREATE POLICY "events_owner_all" ON public.events
  FOR ALL USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- 6. Create robust RLS Policies for Database Rows
CREATE POLICY "database_rows_owner_all" ON public.database_rows
  FOR ALL USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- 7. Create robust RLS Policies for Habits & Logs
CREATE POLICY "habits_owner_all" ON public.habits
  FOR ALL USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "habit_logs_owner_all" ON public.habit_logs
  FOR ALL USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- 8. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_pages_owner_pos ON public.pages(owner_id, position);
CREATE INDEX IF NOT EXISTS idx_blocks_page_pos ON public.blocks(page_id, position);
CREATE INDEX IF NOT EXISTS idx_events_owner_start ON public.events(owner_id, start_at);
CREATE INDEX IF NOT EXISTS idx_db_rows_owner ON public.database_rows(owner_id);
CREATE INDEX IF NOT EXISTS idx_habits_owner ON public.habits(owner_id);
