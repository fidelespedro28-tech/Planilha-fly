'use client';

import React, { useState } from 'react';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { Zap, X, ArrowRight, Check } from 'lucide-react';

export function QuickCaptureModal() {
  const {
    isQuickCaptureOpen,
    setQuickCaptureOpen,
    quickInbox,
    addQuickNote,
    convertQuickNoteToPage
  } = useNotionStore();

  const [text, setText] = useState('');

  if (!isQuickCaptureOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addQuickNote(text);
    setText('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-lg rounded-xl shadow-modal overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-3 border-b border-notion-border dark:border-zinc-800 flex items-center justify-between bg-amber-50 dark:bg-amber-950/20">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-sm">
            <Zap size={18} /> Nota Rápida (Quick Capture Inbox)
          </div>
          <button
            onClick={() => setQuickCaptureOpen(false)}
            className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-notion-muted"
          >
            <X size={16} />
          </button>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Digite sua ideia, reunião ou lembrete rápido..."
            className="w-full h-24 p-3 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg text-sm outline-none resize-none focus:ring-2 focus:ring-amber-500"
            autoFocus
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-notion-muted">Pressione Enter ou Salvar</span>
            <button
              type="submit"
              disabled={!text.trim()}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-50 transition-colors"
            >
              Capturar Nota
            </button>
          </div>
        </form>

        {/* Inbox Items */}
        <div className="p-4 border-t border-notion-border dark:border-zinc-800 max-h-60 overflow-y-auto space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-notion-muted">
            Caixa de Entrada ({quickInbox.length})
          </div>

          {quickInbox.length === 0 ? (
            <div className="text-xs text-notion-muted py-2 italic text-center">Nenhuma nota rápida pendente.</div>
          ) : (
            quickInbox.map((note) => (
              <div
                key={note.id}
                className="p-2.5 rounded-lg border border-notion-border dark:border-zinc-800 bg-white dark:bg-zinc-800/50 flex items-start justify-between gap-2"
              >
                <span className="text-xs text-notion-text dark:text-notion-textDark flex-1">{note.text}</span>
                <button
                  onClick={() => convertQuickNoteToPage(note.id)}
                  className="px-2 py-1 rounded bg-notion-hover dark:hover:bg-zinc-700 text-[11px] text-notion-accent font-medium flex items-center gap-1 shrink-0"
                  title="Converter em Página"
                >
                  Página <ArrowRight size={12} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
