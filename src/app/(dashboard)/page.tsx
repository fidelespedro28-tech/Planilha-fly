'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { BlockEditor } from '@/components/editor/BlockEditor';
import { BookOpen, Calendar, DollarSign, Users, Target, Sparkles, Eye } from 'lucide-react';

export default function DashboardHomePage() {
  const router = useRouter();
  const pages = useNotionStore((s) => s.pages);
  const welcomePage = pages.find((p) => p.id === 'welcome-page') || pages[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="space-y-2 border-b border-notion-border dark:border-zinc-800 pb-4">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
            <Sparkles size={20} />
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-notion-text dark:text-notion-textDark">
            {welcomePage?.title || 'Central de Operações Crazy Style'}
          </h1>
        </div>
        <p className="text-xs text-notion-muted">
          Visão unificada do seu fluxo de trabalho: acesse finanças, reuniões, anotações e rotinas sem cliques desnecessários.
        </p>
      </div>

      {/* 1-Click Module Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        <button
          onClick={() => router.push('/notas')}
          className="p-3 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl text-left hover:border-amber-500 transition-colors shadow-xs group"
        >
          <BookOpen size={18} className="text-amber-500 mb-2 group-hover:scale-110 transition-transform" />
          <div className="font-bold text-xs text-notion-text dark:text-notion-textDark">Anotações</div>
          <div className="text-[10px] text-notion-muted">Central com propriedades</div>
        </button>

        <button
          onClick={() => router.push('/financeiro')}
          className="p-3 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl text-left hover:border-emerald-500 transition-colors shadow-xs group"
        >
          <div className="flex items-center gap-1 mb-2">
            <DollarSign size={18} className="text-emerald-500 group-hover:scale-110 transition-transform" />
            <Eye size={12} className="text-amber-500" />
          </div>
          <div className="font-bold text-xs text-notion-text dark:text-notion-textDark">Financeiro</div>
          <div className="text-[10px] text-notion-muted">Previsão em 1 clique</div>
        </button>

        <button
          onClick={() => router.push('/agenda')}
          className="p-3 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl text-left hover:border-blue-500 transition-colors shadow-xs group"
        >
          <Calendar size={18} className="text-blue-500 mb-2 group-hover:scale-110 transition-transform" />
          <div className="font-bold text-xs text-notion-text dark:text-notion-textDark">Agenda</div>
          <div className="text-[10px] text-notion-muted">Calendário e eventos</div>
        </button>

        <button
          onClick={() => router.push('/reunioes')}
          className="p-3 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl text-left hover:border-purple-500 transition-colors shadow-xs group"
        >
          <Users size={18} className="text-purple-500 mb-2 group-hover:scale-110 transition-transform" />
          <div className="font-bold text-xs text-notion-text dark:text-notion-textDark">Reuniões</div>
          <div className="text-[10px] text-notion-muted">Atas e pautas rápidas</div>
        </button>

        <button
          onClick={() => router.push('/rotinas')}
          className="p-3 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl text-left hover:border-rose-500 transition-colors shadow-xs group"
        >
          <Target size={18} className="text-rose-500 mb-2 group-hover:scale-110 transition-transform" />
          <div className="font-bold text-xs text-notion-text dark:text-notion-textDark">Hábitos</div>
          <div className="text-[10px] text-notion-muted">Rotinas e streaks</div>
        </button>
      </div>

      {/* Block Editor Content */}
      {welcomePage && <BlockEditor pageId={welcomePage.id} />}
    </div>
  );
}
