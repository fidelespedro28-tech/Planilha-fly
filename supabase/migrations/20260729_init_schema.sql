-- ========================================================
-- SUPABASE DATABASE SCHEMA: NOTION CLONE COMPLETO (CRAZY STYLE + CYBERSECURITY)
-- ========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PAGES TABLE (Infinite Hierarchy)
CREATE TABLE IF NOT EXISTS public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID REFERENCES public.pages(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Sem Título',
  icon TEXT DEFAULT '📄',
  cover_url TEXT,
  type TEXT NOT NULL DEFAULT 'doc' CHECK (type IN ('doc', 'database', 'whiteboard', 'finance', 'meeting', 'habits')),
  content JSONB DEFAULT '{}'::jsonb,
  is_favorite BOOLEAN DEFAULT FALSE,
  is_trashed BOOLEAN DEFAULT FALSE,
  position FLOAT DEFAULT 1000.0,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. BLOCKS TABLE (Notion Block Editor)
CREATE TABLE IF NOT EXISTS public.blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'paragraph',
  content JSONB DEFAULT '{}'::jsonb,
  position FLOAT DEFAULT 1000.0,
  parent_id UUID REFERENCES public.blocks(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. DATABASES TABLE
CREATE TABLE IF NOT EXISTS public.databases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID UNIQUE NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Nova Tabela',
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. DATABASE PROPERTIES (Columns)
CREATE TABLE IF NOT EXISTS public.database_properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  database_id UUID NOT NULL REFERENCES public.databases(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('text', 'number', 'select', 'multi_select', 'date', 'checkbox', 'url', 'email', 'phone', 'person', 'file', 'formula', 'created_time')),
  options JSONB DEFAULT '[]'::jsonb,
  position FLOAT DEFAULT 1000.0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. DATABASE ROWS (Data Entries)
CREATE TABLE IF NOT EXISTS public.database_rows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  database_id UUID NOT NULL REFERENCES public.databases(id) ON DELETE CASCADE,
  properties JSONB DEFAULT '{}'::jsonb,
  position FLOAT DEFAULT 1000.0,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. DATABASE VIEWS (Table, Board, Calendar, List, Gallery)
CREATE TABLE IF NOT EXISTS public.database_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  database_id UUID NOT NULL REFERENCES public.databases(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Tabela Padrao',
  type TEXT NOT NULL CHECK (type IN ('table', 'board', 'calendar', 'list', 'gallery', 'timeline')),
  config JSONB DEFAULT '{"filters": [], "sorts": [], "visible_props": []}'::jsonb,
  position FLOAT DEFAULT 1000.0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. EVENTS TABLE (FullCalendar Sync)
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  all_day BOOLEAN DEFAULT FALSE,
  location TEXT,
  meet_link TEXT,
  page_id UUID REFERENCES public.pages(id) ON DELETE SET NULL,
  database_row_id UUID REFERENCES public.database_rows(id) ON DELETE SET NULL,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. HABITS & HABIT LOGS
CREATE TABLE IF NOT EXISTS public.habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  icon TEXT DEFAULT '🎯',
  frequency TEXT DEFAULT 'daily',
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.habit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  completed BOOLEAN DEFAULT TRUE,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  UNIQUE(habit_id, date)
);

-- 10. WHITEBOARD SNAPSHOTS (Tldraw integration)
CREATE TABLE IF NOT EXISTS public.whiteboard_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID UNIQUE NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  data JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. FINANCIAL AUDIT LOGS (Cybersecurity requirement)
CREATE TABLE IF NOT EXISTS public.financial_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  row_id UUID,
  action TEXT NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
  actor_id UUID NOT NULL REFERENCES auth.users(id),
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES - STRICT SECURITY
-- ========================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.databases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whiteboard_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users read and update their own profile
CREATE POLICY "Users access own profile" ON public.profiles
  FOR ALL USING (auth.uid() = id);

-- Pages: users access their own pages
CREATE POLICY "Users access own pages" ON public.pages
  FOR ALL USING (auth.uid() = owner_id);

-- Blocks: users access blocks belonging to their pages
CREATE POLICY "Users access own blocks" ON public.blocks
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.pages
      WHERE pages.id = blocks.page_id AND pages.owner_id = auth.uid()
    )
  );

-- Databases: users access databases belonging to their pages
CREATE POLICY "Users access own databases" ON public.databases
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.pages
      WHERE pages.id = databases.page_id AND pages.owner_id = auth.uid()
    )
  );

-- Database Properties: via database owner page
CREATE POLICY "Users access own db properties" ON public.database_properties
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.databases d
      JOIN public.pages p ON p.id = d.page_id
      WHERE d.id = database_properties.database_id AND p.owner_id = auth.uid()
    )
  );

-- Database Rows: owner matching auth.uid()
CREATE POLICY "Users access own db rows" ON public.database_rows
  FOR ALL USING (auth.uid() = owner_id);

-- Database Views: via database owner page
CREATE POLICY "Users access own db views" ON public.database_views
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.databases d
      JOIN public.pages p ON p.id = d.page_id
      WHERE d.id = database_views.database_id AND p.owner_id = auth.uid()
    )
  );

-- Events: owner matching auth.uid()
CREATE POLICY "Users access own events" ON public.events
  FOR ALL USING (auth.uid() = owner_id);

-- Habits & Habit Logs: owner matching auth.uid()
CREATE POLICY "Users access own habits" ON public.habits
  FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "Users access own habit logs" ON public.habit_logs
  FOR ALL USING (auth.uid() = owner_id);

-- Whiteboard Snapshots: via page owner
CREATE POLICY "Users access own whiteboards" ON public.whiteboard_snapshots
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.pages
      WHERE pages.id = whiteboard_snapshots.page_id AND pages.owner_id = auth.uid()
    )
  );

-- Financial Audit Logs: owner read only
CREATE POLICY "Users read own financial audit logs" ON public.financial_audit_logs
  FOR SELECT USING (auth.uid() = actor_id);

-- ========================================================
-- AUTOMATIC SEED TRIGGER FOR NEW USERS
-- ========================================================
CREATE OR REPLACE FUNCTION public.handle_new_user_seed()
RETURNS TRIGGER AS $$
DECLARE
  welcome_page_id UUID;
  agenda_page_id UUID;
  finance_page_id UUID;
  meetings_page_id UUID;
  db_id UUID;
BEGIN
  -- Insert profile
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Copy User'),
    NEW.raw_user_meta_data->>'avatar_url'
  ) ON CONFLICT (id) DO NOTHING;

  -- Seed Page 1: Comece Aqui (Welcome)
  INSERT INTO public.pages (id, title, icon, cover_url, type, owner_id, position)
  VALUES (gen_random_uuid(), '🚀 Comece Aqui (Notion Copy)', '👋', NULL, 'doc', NEW.id, 100.0)
  RETURNING id INTO welcome_page_id;

  INSERT INTO public.blocks (page_id, type, content, position) VALUES
  (welcome_page_id, 'h1', '{"text": "Bem-vindo ao seu Notion Clone Completo!"}', 1.0),
  (welcome_page_id, 'paragraph', '{"text": "Este sistema foi construído com os princípios da Crazy Style: alta velocidade, poucos cliques e informação rápida."}', 2.0),
  (welcome_page_id, 'callout', '{"text": "💡 Dica: Pressione Ctrl+K (Cmd+K no Mac) para abrir a Busca Global ou pressione C para criar uma nota rápida."}', 3.0),
  (welcome_page_id, 'to_do', '{"text": "Explorar o Controle Financeiro com visualização rápida (ícone de olho)", "checked": false}', 4.0),
  (welcome_page_id, 'to_do', '{"text": "Testar a Agenda e criar uma reunião em 1 clique", "checked": false}', 5.0),
  (welcome_page_id, 'to_do', '{"text": "Criar um Whiteboard de fluxo para apresentações", "checked": false}', 6.0);

  -- Seed Page 2: Minha Agenda
  INSERT INTO public.pages (id, title, icon, type, owner_id, position)
  VALUES (gen_random_uuid(), '📅 Minha Agenda & Compromissos', '📅', 'doc', NEW.id, 200.0)
  RETURNING id INTO agenda_page_id;

  -- Seed Page 3: Controle Financeiro
  INSERT INTO public.pages (id, title, icon, type, owner_id, position)
  VALUES (gen_random_uuid(), '💰 Controle Financeiro Mensal', '💵', 'finance', NEW.id, 300.0)
  RETURNING id INTO finance_page_id;

  -- Seed Database for Finance
  INSERT INTO public.databases (page_id, title, description)
  VALUES (finance_page_id, 'Faturamento & Lançamentos', 'Controle completo de entradas e saídas')
  RETURNING id INTO db_id;

  -- Default properties for Finance DB
  INSERT INTO public.database_properties (database_id, name, type, options, position) VALUES
  (db_id, 'Descricao', 'text', '[]'::jsonb, 1.0),
  (db_id, 'Tipo', 'select', '[{"name": "Entrada", "color": "green"}, {"name": "Saida", "color": "red"}]'::jsonb, 2.0),
  (db_id, 'Valor (R$)', 'number', '[]'::jsonb, 3.0),
  (db_id, 'Categoria', 'select', '[{"name": "Vendas", "color": "blue"}, {"name": "Servicos", "color": "purple"}, {"name": "Software", "color": "orange"}, {"name": "Outros", "color": "gray"}]'::jsonb, 4.0),
  (db_id, 'Data', 'date', '[]'::jsonb, 5.0),
  (db_id, 'Status', 'select', '[{"name": "Pago", "color": "green"}, {"name": "Pendente", "color": "yellow"}]'::jsonb, 6.0),
  (db_id, 'Comprovante', 'file', '[]'::jsonb, 7.0);

  -- Default View for Finance DB
  INSERT INTO public.database_views (database_id, name, type, config, position) VALUES
  (db_id, 'Controle Mensal', 'table', '{"visible_props": ["Descricao", "Tipo", "Valor (R$)", "Categoria", "Data", "Status", "Comprovante"]}'::jsonb, 1.0);

  -- Sample Finance Rows
  INSERT INTO public.database_rows (database_id, properties, owner_id, position) VALUES
  (db_id, '{"Descricao": "Desenvolvimento Web Crazy Style", "Tipo": "Entrada", "Valor (R$)": 4500, "Categoria": "Servicos", "Data": "2026-07-28", "Status": "Pago", "Comprovante": "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c"}'::jsonb, NEW.id, 1.0),
  (db_id, '{"Descricao": "Assinatura Servidores & Cloud", "Tipo": "Saida", "Valor (R$)": 350, "Categoria": "Software", "Data": "2026-07-25", "Status": "Pago", "Comprovante": "https://images.unsplash.com/photo-1554224154-26032ffc0d07"}'::jsonb, NEW.id, 2.0);

  -- Seed Page 4: Reuniões
  INSERT INTO public.pages (id, title, icon, type, owner_id, position)
  VALUES (gen_random_uuid(), '🤝 Central de Reuniões', '🤝', 'meeting', NEW.id, 400.0);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger execution on auth.users signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_seed();
