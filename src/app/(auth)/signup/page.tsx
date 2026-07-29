'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const supabase = createClient();
      await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName }
        }
      });
      router.push('/');
    } catch (err) {
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-sm bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-2xl shadow-modal p-6 space-y-6">
        <div className="text-center space-y-1">
          <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black font-extrabold flex items-center justify-center mx-auto text-lg shadow-xs">
            N
          </div>
          <h1 className="text-xl font-extrabold tracking-tight">Criar Conta no Notion Copy</h1>
          <p className="text-xs text-notion-muted">Preencha seus dados para inicializar seu workspace</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-3">
          <div>
            <label className="text-[11px] font-bold uppercase text-notion-muted">Nome Completo</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Copy User"
              className="w-full mt-1 p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg text-xs outline-none focus:ring-2 focus:ring-notion-accent"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase text-notion-muted">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full mt-1 p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg text-xs outline-none focus:ring-2 focus:ring-notion-accent"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase text-notion-muted">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full mt-1 p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg text-xs outline-none focus:ring-2 focus:ring-notion-accent"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-notion-accent hover:bg-notion-accentHover text-white font-bold text-xs rounded-lg transition-colors shadow-xs"
          >
            {loading ? 'Criando Conta...' : 'Criar Conta e Iniciar'}
          </button>
        </form>

        <div className="text-center text-xs text-notion-muted">
          Já possui conta?{' '}
          <Link href="/login" className="text-notion-accent font-semibold hover:underline">
            Fazer Login
          </Link>
        </div>
      </div>
    </div>
  );
}
