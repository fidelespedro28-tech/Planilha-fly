# 📋 Checklist Supabase Produção

Antes ou logo após realizar o deploy da aplicação na Vercel, certifique-se de validar os seguintes itens no painel do Supabase (https://supabase.com/dashboard):

---

## 1. Migrações de Banco de Dados (SQL Editor)
No **SQL Editor** do Supabase, certifique-se de ter executado os scripts SQL contidos na pasta `supabase/migrations/` na seguinte ordem:
- [x] `20260729_init_schema.sql` (Criação de tabelas, tipos e RLS inicial)
- [x] `20260729_v2_schema_enhancements.sql` (Propriedades JSONB e drop do whiteboard)
- [x] `20260730_fix_rls_persistence.sql` (Correção de RLS e permissões de escrita/leitura)
- [x] `20260731_anticheat_hardening.sql` (Triggers server-side anti-cheat, validação financeira e tabela `audit_logs`)

---

## 2. Configuração de URL e Redirecionamento de Autenticação
Vá em **Authentication > URL Configuration**:
- [ ] **Site URL**: `https://planilha-fly.vercel.app` (ou o domínio final da Vercel)
- [ ] **Redirect URLs (Adicione ambas)**:
  - `https://*.vercel.app/**`
  - `http://localhost:3000/**`

---

## 3. Segurança & API Keys
- [ ] **Anon Key**: Certifique-se de que a variável `NEXT_PUBLIC_SUPABASE_ANON_KEY` configurada na Vercel seja a chave pública `anon public`.
- [ ] **Service Role Key**: A chave `service_role` **NUNCA** deve ser exposta nas variáveis `NEXT_PUBLIC_` nem no front-end.
- [ ] **Row Level Security (RLS)**: Confirmar se o RLS está com status **ENABLED** para todas as tabelas (`pages`, `blocks`, `events`, `database_rows`, `habits`, `habit_logs`, `audit_logs`).
