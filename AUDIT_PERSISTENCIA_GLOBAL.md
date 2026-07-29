# 🔍 AUDITORIA DE PERSISTÊNCIA GLOBAL UNIFICADA

**Data**: 2026-08-03  
**Objetivo**: Garantir que o Supabase seja a ÚNICA fonte da verdade de todo o workspace, eliminando bugs onde dados deletados retornam ao pressionar `F5` ou ao abrir em outro dispositivo.

---

## 📊 Matriz de Entidades & Diagnóstico do Estado Inicial

| Entidade | Sincroniza Supabase no Create? | Sincroniza Supabase no Update? | Sincroniza Supabase no Delete? | Persiste após F5? | Sincronizado em Outro PC? | Diagnóstico & Ação Correutiva |
|---|---|---|---|---|---|---|
| **Reuniões (`MeetingsView`)** | ❌ Não (Estado local estático) | ❌ Não (Estado local estático) | ❌ Não (Retornava no F5) | ❌ **REVERTEIA NO F5** | ❌ **NÃO** | **CRÍTICO**: Migrado 100% para o Supabase via `events`/`pages` |
| **Páginas & Anotações** | ✅ Sim | ✅ Sim | ✅ Soft Delete | ✅ Sim | ✅ Sim | Adicionada foto de estado para rollback e `owner_id` estrito |
| **Agenda & Calendário** | ✅ Sim | ✅ Sim | ✅ Hard Delete | ✅ Sim | ✅ Sim | Adicionado `persistService` genérico com `owner_id` |
| **Lançamentos Financeiros** | ✅ Sim | ✅ Sim | ✅ Hard Delete | ✅ Sim | ✅ Sim | Migrado para a camada de serviço `persistService` |
| **Tracker de Hábitos** | ✅ Sim | ✅ Sim | ✅ Hard Delete | ✅ Sim | ✅ Sim | Exclusão em cascata de `habit_logs` no Supabase |
| **Blocos de Texto (`BlockEditor`)** | ✅ Sim | ✅ Sim | ✅ Hard Delete | ✅ Sim | ✅ Sim | Carregamento dinâmico via `DataProvider` por `page_id` |

---

## 🔒 Princípios do Sistema Único Unificado:
1. **Fonte Única da Verdade**: O banco de dados Supabase substitui completamente qualquer cache de memória ao iniciar a aplicação ou dar `F5`.
2. **Persistência em 2 Vias (Create, Update, Delete)**: Cada clique na interface atualiza visualmente o estado otimista e chama a API remota via `persistService.ts` com validação de `owner_id = auth.uid()`.
3. **Rollback Visual em Falha de Rede**: Se a conexão com o Supabase falhar, a ação é revertida na UI e um toast explicativo é exibido.
