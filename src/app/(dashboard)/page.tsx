'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { BlockEditor } from '@/components/editor/BlockEditor';
import { BookOpen, Calendar, DollarSign, Users, Target } from 'lucide-react';

export default function DashboardHomePage() {
  const router = useRouter();
  const pages = useNotionStore((s) => s.pages);
  const welcomePage = pages.find((p) => p.id === 'welcome-page') || pages[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Title & Icon Header */}
      <div className="space-y-2 border-b border-notion-border dark:border-zinc-800 pb-4">
        <div className="text-4xl select-none">{welcomePage?.icon || '👋'}</div>
        <h1 className="text-3xl font-extrabold tracking-tight text-notion-text dark:text-notion-textDark">
          {welcomePage?.title || '🚀 Comece Aqui (V2 Refatorado)'}
        </h1>
        <p className="text-xs text-notion-muted">
          Ambiente pessoal configurado sob a filosofia Crazy Style: velocidade máxima, CRUD 100% completo, sem lentidão e sem burocracia.
        </p>
      </div>

      {/* 1-Click Module Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <button
          onClick={() => router.push('/notas')}
          className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-xl text-left hover:scale-[1.02] transition-transform"
        >
          <BookOpen size={20} className="text-amber-600 dark:text-amber-400 mb-1" />
          <div className="font-bold text-xs text-amber-900 dark:text-amber-200">Central Anotações</div>
          <div className="text-[10px] text-amber-700 dark:text-amber-400">Notas ricas com propriedades</div>
        </button>

        <button
          onClick={() => router.push('/financeiro')}
          className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-left hover:scale-[1.02] transition-transform"
        >
          <DollarSign size={20} className="text-emerald-600 dark:text-emerald-400 mb-1" />
          <div className="font-bold text-xs text-emerald-900 dark:text-emerald-200">Financeiro (Olho 👁️)</div>
          <div className="text-[10px] text-emerald-700 dark:text-emerald-400">Ver detalhes em 1 clique</div>
        </button>

        <button
          onClick={() => router.push('/agenda')}
          className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 rounded-xl text-left hover:scale-[1.02] transition-transform"
        >
          <Calendar size={20} className="text-blue-600 dark:text-blue-400 mb-1" />
          <div className="font-bold text-xs text-blue-900 dark:text-blue-200">Agenda & Calendário</div>
          <div className="text-[10px] text-blue-700 dark:text-blue-400">Editar e arrastar eventos</div>
        </button>

        <button
          onClick={() => router.push('/reunioes')}
          className="p-3 bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/40 rounded-xl text-left hover:scale-[1.02] transition-transform"
        >
          <Users size={20} className="text-purple-600 dark:text-purple-400 mb-1" />
          <div className="font-bold text-xs text-purple-900 dark:text-purple-200">Nova Reunião Agora</div>
          <div className="text-[10px] text-purple-700 dark:text-purple-400">Automação de ata rápida</div>
        </button>

        <button
          onClick={() => router.push('/rotinas')}
          className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 rounded-xl text-left hover:scale-[1.02] transition-transform"
        >
          <Target size={20} className="text-rose-600 dark:text-rose-400 mb-1" />
          <div className="font-bold text-xs text-rose-900 dark:text-rose-200">Rotinas & Hábitos</div>
          <div className="text-[10px] text-rose-700 dark:text-rose-400">Grid de streaks diário</div>
        </button>
      </div>

      {/* Block Editor Content */}
      {welcomePage && <BlockEditor pageId={welcomePage.id} />}
    </div>
  );
}
