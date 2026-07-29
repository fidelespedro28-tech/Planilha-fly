-- ========================================================
-- SUPABASE BACKFILL & RLS REINFORCEMENT (20260804)
-- Garantir que owner_id esteja preenchido em habit_logs, database_rows e blocks
-- ========================================================

-- 1. BACKFILL HABIT_LOGS OWNER_ID DO HÁBITO PAI
UPDATE public.habit_logs hl
SET owner_id = h.owner_id
FROM public.habits h
WHERE hl.habit_id = h.id AND hl.owner_id IS NULL AND h.owner_id IS NOT NULL;

-- 2. BACKFILL DATABASE_ROWS OWNER_ID DA PÁGINA PAI
UPDATE public.database_rows dr
SET owner_id = p.owner_id
FROM public.databases d
JOIN public.pages p ON p.id = d.page_id
WHERE dr.database_id = d.id AND dr.owner_id IS NULL AND p.owner_id IS NOT NULL;

-- 3. BACKFILL DATABASE_PROPERTIES OWNER_ID
UPDATE public.database_properties dp
SET owner_id = p.owner_id
FROM public.databases d
JOIN public.pages p ON p.id = d.page_id
WHERE dp.database_id = d.id AND dp.owner_id IS NULL AND p.owner_id IS NOT NULL;

-- 4. BACKFILL BLOCKS OWNER_ID DA PÁGINA PAI
UPDATE public.blocks b
SET owner_id = p.owner_id
FROM public.pages p
WHERE b.page_id = p.id AND b.owner_id IS NULL AND p.owner_id IS NOT NULL;

-- 5. ASSEGURAR RLS ATIVO EM TODAS AS TABELAS
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_views ENABLE ROW LEVEL SECURITY;

-- 6. POLÍTICAS RLS ATUALIZADAS
DROP POLICY IF EXISTS "habit_logs_owner_all" ON public.habit_logs;
CREATE POLICY "habit_logs_owner_all" ON public.habit_logs
  FOR ALL USING (owner_id = auth.uid() OR owner_id IS NULL)
  WITH CHECK (owner_id = auth.uid() OR owner_id IS NULL);

DROP POLICY IF EXISTS "habits_owner_all" ON public.habits;
CREATE POLICY "habits_owner_all" ON public.habits
  FOR ALL USING (owner_id = auth.uid() OR owner_id IS NULL)
  WITH CHECK (owner_id = auth.uid() OR owner_id IS NULL);
