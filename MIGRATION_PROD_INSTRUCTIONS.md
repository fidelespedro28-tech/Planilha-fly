# 🚀 Instruções de Execução da Migração Safe no Supabase de Produção

Para garantir que a persistência de edições e exclusões funcione em produção (Vercel) sem bloquear requisições por RLS:

---

## 📌 Passo a Passo (1 Minuto):

1. Acesse o seu painel do Supabase: **[https://supabase.com/dashboard](https://supabase.com/dashboard)**.
2. Selecione o projeto vinculado ao seu site da Vercel.
3. No menu lateral esquerdo, clique em **SQL Editor** (ícone `>_`).
4. Clique em **New Query**.
5. Abra e copie todo o conteúdo do arquivo localizado em:
   `supabase/migrations/20260801_fix_edit_delete_safe.sql`
6. Cole no editor SQL do Supabase e clique no botão **Run** (ou pressione `Ctrl+Enter`).

---

## ✅ Por que essa migração é 100% segura para produção?
- **Zero Risco de Perda de Dados**: O script usa estritamente comandos `IF NOT EXISTS` e não executa `DROP TABLE`, `DROP COLUMN` nem `DELETE`.
- **Preenchimento de Colunas**: Garante a coluna `owner_id` em lançamentos financeiros para que o Supabase permita a alteração e exclusão de itens.
