# 🚀 Guia Oficial de Deploy na Vercel - Planilha-fly

Seu código já está versionado e pushado no GitHub:
👉 **https://github.com/fidelespedro28-tech/Planilha-fly.git**

---

## ⚡ Opção 1: Deploy Automático pelo Dashboard da Vercel (Recomendado - 2 Minutos)

1. Acesse **[https://vercel.com/new](https://vercel.com/new)**.
2. Faça login com a sua conta do GitHub.
3. Em **Import Git Repository**, procure e selecione: `fidelespedro28-tech/Planilha-fly`.
4. Configure as opções do projeto:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (Seu `package.json` está na raiz do repositório)
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
5. Em **Environment Variables**, adicione as 2 variáveis obrigatórias do Supabase:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://seu-projeto.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `sua-anon-key-aqui`
6. Clique em **Deploy**.
7. Aguarde 1 a 2 minutos. A Vercel executará o `npm run build` na região `gru1` (São Paulo) para menor latência no Brasil!

---

## 💻 Opção 2: Deploy via Terminal (Vercel CLI)

Se tiver a Vercel CLI instalada na sua máquina, execute no terminal:

```bash
cd "C:\Users\alvar\Documents\PLANILHA 2026 10K\notion-clone"
vercel login
vercel --prod
```

---

## 🔍 Solução de Problemas (Troubleshooting)

- **Erro "No Output Directory named .next"**: Certifique-se de que o **Root Directory** na Vercel está marcado como `./` (ou a pasta contendo o `package.json`).
- **Erro de Conexão no Supabase**: Verifique se você cadastrou a URL de produção da Vercel no Supabase (**Authentication > URL Configuration > Site URL**).
- **Tela Branca em Produção**: Verifique se as variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` foram adicionadas para os ambientes *Production*, *Preview* e *Development* na Vercel.
