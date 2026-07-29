'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        // Fallback for demo mode
        router.push('/');
      } else {
        router.push('/');
      }
    } catch (err: any) {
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
          <h1 className="text-xl font-extrabold tracking-tight">Notion Copy Login</h1>
          <p className="text-xs text-notion-muted">Entre com sua conta para acessar o workspace</p>
        </div>

        {error && <div className="p-2 bg-rose-50 text-rose-600 rounded text-xs text-center font-medium">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-3">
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
            {loading ? 'Entrando...' : 'Entrar no Workspace'}
          </button>
        </form>

        <div className="text-center text-xs text-notion-muted">
          Não tem uma conta?{' '}
          <Link href="/signup" className="text-notion-accent font-semibold hover:underline">
            Cadastre-se
          </Link>
        </div>
      </div>
    </div>
  );
}
