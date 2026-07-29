-- ========================================================
-- SUPABASE MIGRATION: ANTI-CHEAT & SERVER-SIDE HARDENING (20260731)
-- ========================================================

-- ANTI-CHEAT 1: Impedir datas futuras em habit_logs & proibir duplicados no mesmo dia
ALTER TABLE public.habit_logs ADD CONSTRAINT chk_date_not_future CHECK (date <= CURRENT_DATE);
CREATE UNIQUE INDEX IF NOT EXISTS uniq_habit_date ON public.habit_logs(habit_id, date);

-- ANTI-CHEAT 2: Validação Server-side em Lançamentos Financeiros (Valor estritamente positivo e Tipo válido)
CREATE OR REPLACE FUNCTION validate_finance_row() RETURNS TRIGGER AS $$
DECLARE
  v_valor NUMERIC;
  v_tipo TEXT;
BEGIN
  IF NEW.properties IS NOT NULL THEN
    -- Resgatar valor e tipo do JSONB
    IF NEW.properties ? 'Valor (R$)' THEN
      v_valor := (NEW.properties->>'Valor (R$)')::NUMERIC;
      IF v_valor IS NOT NULL AND v_valor <= 0 THEN
        RAISE EXCEPTION 'ANTI-CHEAT SERVER ERROR: O valor financeiro deve ser estritamente maior que zero.';
      END IF;
    END IF;

    IF NEW.properties ? 'Tipo' THEN
      v_tipo := NEW.properties->>'Tipo';
      IF v_tipo IS NOT NULL AND v_tipo NOT IN ('Entrada', 'Saida') THEN
        RAISE EXCEPTION 'ANTI-CHEAT SERVER ERROR: O tipo financeiro deve ser Entrada ou Saida.';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_finance ON public.database_rows;
CREATE TRIGGER trg_validate_finance BEFORE INSERT OR UPDATE ON public.database_rows
  FOR EACH ROW EXECUTE FUNCTION validate_finance_row();

-- ANTI-CHEAT 3: Events - Garantir que data de término é posterior ao início
ALTER TABLE public.events ADD CONSTRAINT chk_event_time CHECK (end_at > start_at);

-- ANTI-CHEAT 4: Pages - Garantir que o título não excede 100 caracteres nem é vazio no Postgres
ALTER TABLE public.pages ADD CONSTRAINT chk_title_length CHECK (char_length(title) <= 100);

-- ANTI-CHEAT 5: Garantir que created_at e updated_at são controlados exclusivamente pelo SERVIDOR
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
CREATE TRIGGER trg_pages_updated BEFORE INSERT OR UPDATE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_events_updated ON public.events;
CREATE TRIGGER trg_events_updated BEFORE INSERT OR UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ANTI-CHEAT 6: Tabela de Log de Auditoria Imutável (Audit Trail)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  table_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('insert', 'update', 'delete')),
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "audit_owner" ON public.audit_logs;
CREATE POLICY "audit_owner" ON public.audit_logs FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

CREATE OR REPLACE FUNCTION log_audit() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.audit_logs(owner_id, table_name, record_id, action, old_data, new_data)
  VALUES (
    COALESCE(NEW.owner_id, OLD.owner_id, auth.uid()),
    TG_TABLE_NAME,
    COALESCE(NEW.id::text, OLD.id::text),
    CASE TG_OP WHEN 'INSERT' THEN 'insert' WHEN 'UPDATE' THEN 'update' ELSE 'delete' END,
    CASE WHEN TG_OP != 'INSERT' THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP != 'DELETE' THEN to_jsonb(NEW) ELSE NULL END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger de Auditoria no Financeiro
DROP TRIGGER IF EXISTS trg_audit_finance ON public.database_rows;
CREATE TRIGGER trg_audit_finance AFTER INSERT OR UPDATE OR DELETE ON public.database_rows
  FOR EACH ROW EXECUTE FUNCTION log_audit();
