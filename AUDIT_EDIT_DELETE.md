# 🔍 AUDIT EDIT & DELETE - PERSISTÊNCIA EM PRODUÇÃO

**Data**: 2026-08-01  
**Alvo**: Garantir que TODAS as edições e exclusões (Soft Delete & Permanent Delete) em todos os módulos persistam 100% no Supabase e resistam ao `F5` sem falhas silenciosas.

---

## 📋 Mapeamento das Funções Auditadas em `useNotionStore.ts`

| Função | Status Anterior | Causa do Bug | Correção Aplicada (Modo Safe) |
|---|---|---|---|
| `updatePage` | **Incompleto** | Faltava rollback em erro e sincronização estrita de `owner_id` | Adicionado `.eq('id', id).eq('owner_id', user.id)`, foto do estado anterior para rollback e toast de erro. |
| `deletePage` | **Soft Delete Local** | Atualizava estado visual sem confirmação de persistência no DB | `is_trashed: true` enviado via Supabase com `.eq('owner_id', user.id)` + Rollback. |
| `restorePage` | **Local** | Faltava chamada ao Supabase | Implementado `is_trashed: false` via `.update()` no Supabase + Rollback. |
| `permanentDeletePage` | **Não Existia** | Exclusão definitiva só limpava a memória | Criado `permanentDeletePage` com `supabase.from('pages').delete().eq('id', id).eq('owner_id', user.id)`. |
| `updateBlock` | **Otimista sem Rollback** | Se o Supabase estivesse indisponível, não reverteu a UI | Adicionado `oldBlocks` snapshot e tratamento de erro de rede. |
| `deleteBlock` | **Local** | Deletava do array local sem chamar `.delete()` no Postgres | Implementado `supabase.from('blocks').delete().eq('id', blockId)` + Rollback. |
| `updateEvent` | **Sem Validação de IDOR** | Atualizava sem checar `owner_id` no banco | Adicionado `.eq('id', id).eq('owner_id', user.id)` + Rollback. |
| `deleteEvent` | **Incompleto** | Não garantia exclusão no Supabase com rollback | Adicionado `supabase.from('events').delete().eq('id', id).eq('owner_id', user.id)`. |
| `updateFinanceRow` | **Incompleto** | Faltava `owner_id` no `.eq()` | Adicionado `.eq('id', id).eq('owner_id', user.id)` + Rollback + Zod. |
| `deleteFinanceRow` | **Incompleto** | Faltava rollback em caso de falha de conexão | Adicionado snapshot de rollback e toast de erro. |
| `updateHabit` | **Incompleto** | Não sincronizava edições de ícone/frequência no DB | Adicionado `.update(updates).eq('id', id).eq('owner_id', user.id)`. |
| `deleteHabit` | **Parcial** | Deletava hábito mas deixava logs órfãos no banco | Adicionado exclusão em cascata dos `habit_logs` no Supabase + Rollback. |
| `toggleHabitLog` | **Parcial** | Em caso de exclusão de marcação, o log permanecia no Postgres | Implementado `.delete().eq('id', log.id)` e `.insert()` estritos. |

---

## 🔒 Princípios de Segurança Safe Mode Aplicados:
1. **Zero Destructive Schema Changes**: Nenhuma coluna ou tabela foi deletada no banco Postgres.
2. **Soft Delete Padrão**: Páginas são marcadas com `is_trashed = true` por padrão para evitar perda acidental de dados em produção.
3. **Rollback Automático**: Se qualquer requisição ao Supabase falhar, o estado da interface reverte para o estado original imediatamente e avisa o usuário via toast visual.
