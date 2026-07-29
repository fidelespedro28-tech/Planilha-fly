-- ========================================================
-- SUPABASE MIGRATION: NOTION CLONE V2 ENHANCEMENTS
-- ========================================================

-- 1. DROP WHITEBOARD TABLE DEFINITIVELY
DROP TABLE IF EXISTS public.whiteboard_snapshots CASCADE;

-- 2. ENHANCE PAGES TABLE WITH RICH NOTE METADATA
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS properties JSONB DEFAULT '{
  "status": "em_andamento",
  "category": "trabalho",
  "tags": ["geral"],
  "priority": "media",
  "due_date": null,
  "word_count": 0,
  "read_time": 1,
  "is_archived": false,
  "last_viewed_at": null
}'::jsonb;

-- 3. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_pages_owner_id ON public.pages(owner_id);
CREATE INDEX IF NOT EXISTS idx_pages_parent_id ON public.pages(parent_id);
CREATE INDEX IF NOT EXISTS idx_blocks_page_id ON public.blocks(page_id);
CREATE INDEX IF NOT EXISTS idx_database_rows_database_id ON public.database_rows(database_id);
CREATE INDEX IF NOT EXISTS idx_events_owner_id ON public.events(owner_id);
CREATE INDEX IF NOT EXISTS idx_events_start_at ON public.events(start_at);
CREATE INDEX IF NOT EXISTS idx_habits_owner_id ON public.habits(owner_id);
CREATE INDEX IF NOT EXISTS idx_habit_logs_date ON public.habit_logs(date);
