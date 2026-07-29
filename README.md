# 🚀 Crazy Style Workspace - Notion Clone Pessoal

> Seu sistema Notion-like 100% seu, rápido, simples e com poucos cliques. Organize agendas, finanças, reuniões, notas e rotinas em um só lugar.

Filosofia **Crazy Style**: Interface Simples, Poucos Cliques, Informação Rápida, Facilidade Operacional.

---

## 🛠️ Stack Tecnológica

- **Core**: Next.js 14+ App Router + TypeScript + React
- **Estilização**: Tailwind CSS + Lucide Icons + Framer Motion
- **Backend & Database**: Supabase (Auth, Postgres + RLS, Realtime)
- **Tabelas & Gráficos**: TanStack Table + FullCalendar + Recharts
- **Estado & Validação**: Zustand + Zod + DOMPurify (Sanitização XSS)

---

## ✨ Features Implementadas

- 📄 **Páginas Infinitas**: Hierarquia completa + favoritos + lixeira + busca global `Ctrl+K`.
- 🧱 **Editor de Blocos Notion**: Comandos `/`, drag handles, menu flutuante (bubble menu), callouts, código, toggles e salvamento automático.
- 💰 **Controle Financeiro com Olho 👁️**: Tabela com botão de pré-visualização rápida de comprovantes sem sair da tela + resumo financeiro.
- 📅 **Agenda & Calendário Global**: FullCalendar com drag & drop + modais de edição e exclusão.
- 🤝 **Central de Reuniões Rápidas**: Atas estruturadas com pauta, encaminhamentos e status.
- 🎯 **Tracker de Hábitos & Rotinas**: Visualização estilo GitHub commits + streaks diários com trava de data.
- 📝 **Central de Anotações Executivas (`/notas`)**: Visões em Grade ou Tabela com filtros por status, categoria, prioridade e visualização rápida 👁️.
- 🔒 **Blindagem Anti-Bug & Anti-Cheat**: Validação Zod estrita, RLS em 11 tabelas no Postgres, triggers server-side, `audit_logs` imutável, rate-limiting e Error Boundaries.
- 📱 **100% Responsivo**: Layout Mobile-First adaptado de 320px a 2560px com BottomNav e Cards responsivos.

---

## 🚀 Deploy na Vercel

### Deploy Automático pelo Dashboard (Recomendado)

1. Acesse **[https://vercel.com/new](https://vercel.com/new)**.
2. Importe o repositório: `https://github.com/fidelespedro28-tech/Planilha-fly.git`.
3. **Framework Preset**: Next.js (detectado automaticamente).
4. Em **Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL` = sua URL do Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = sua chave anônima do Supabase
5. Clique em **Deploy**.

---

## 🔒 Segurança (Zero Trust & Cyber Defense)

- Row Level Security (RLS) ativado em todas as tabelas Postgres (`owner_id = auth.uid()`).
- Validação server-side via triggers PL/pgSQL para impedir valores financeiros negativos ou datas futuras em hábitos.
- Sanitização contra XSS utilizando DOMPurify em renderizações JSONB.
- Security Headers configurados no Next.js (X-Frame-Options, X-Content-Type-Options, Referrer-Policy, CSP, HSTS).
- Rastreamento e auditoria em `audit_logs`.

---

## 📦 Como Rodar o Projeto Localmente

```bash
git clone https://github.com/fidelespedro28-tech/Planilha-fly.git
cd Planilha-fly
npm install
npm run dev
```

---

## 📝 Licença
MIT - Licença livre para uso pessoal.

*Desenvolvido sob a Filosofia Crazy Style: velocidade máxima e zero burocracia.*
