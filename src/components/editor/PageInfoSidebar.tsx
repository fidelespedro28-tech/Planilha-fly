'use client';

import React, { useState } from 'react';
import { Page } from '@/types';
import {
  Info,
  ChevronRight,
  ChevronLeft,
  Copy,
  Star,
  Archive,
  Share2,
  Trash2,
  FileText,
  Clock,
  Paperclip,
  History
} from 'lucide-react';
import { toast } from 'sonner';

interface PageInfoSidebarProps {
  page: Page;
  wordCount?: number;
  onDuplicate?: () => void;
  onFavorite?: () => void;
  onDelete?: () => void;
}

export function PageInfoSidebar({
  page,
  wordCount = 0,
  onDuplicate,
  onFavorite,
  onDelete
}: PageInfoSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link da nota copiado!');
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed right-3 top-16 z-20 p-2 bg-white dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg shadow-popover text-notion-muted hover:text-black dark:hover:text-white transition-colors"
        title="Painel de Informações da Nota"
      >
        {isOpen ? <ChevronRight size={16} /> : <Info size={16} />}
      </button>

      {/* Info Drawer Panel */}
      {isOpen && (
        <aside className="w-64 bg-zinc-50 dark:bg-zinc-900 border-l border-notion-border dark:border-zinc-800 p-4 space-y-5 text-xs animate-in slide-in-from-right duration-200">
          <div className="flex items-center justify-between border-b border-notion-border dark:border-zinc-800 pb-2">
            <span className="font-bold text-xs flex items-center gap-1.5 text-notion-text dark:text-notion-textDark">
              <Info size={14} className="text-amber-500" /> Informações da Nota
            </span>
            <button onClick={() => setIsOpen(false)} className="text-notion-muted hover:text-black">
              <ChevronRight size={14} />
            </button>
          </div>

          {/* Stat Metrics */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-notion-muted">Métricas</div>
            <div className="p-2.5 bg-white dark:bg-zinc-800/60 rounded-lg border border-notion-border dark:border-zinc-800 space-y-1">
              <div className="flex justify-between">
                <span className="text-notion-muted">Palavras:</span>
                <span className="font-bold">{wordCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-notion-muted">Tempo Leitura:</span>
                <span className="font-bold">{readTime} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-notion-muted">Criado em:</span>
                <span className="font-mono text-[11px]">{new Date(page.created_at).toLocaleDateString('pt-BR')}</span>
              </div>
            </div>
          </div>

          {/* Quick Action Shortcuts */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-notion-muted">Ações Rápidas</div>
            <div className="space-y-1">
              {onFavorite && (
                <button
                  onClick={onFavorite}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-800 hover:bg-notion-hover font-medium text-amber-600 dark:text-amber-400 border border-notion-border dark:border-zinc-800"
                >
                  <Star size={13} className={page.is_favorite ? 'fill-amber-500' : ''} />
                  {page.is_favorite ? 'Remover Favorito' : 'Favoritar Nota'}
                </button>
              )}

              {onDuplicate && (
                <button
                  onClick={onDuplicate}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-800 hover:bg-notion-hover font-medium border border-notion-border dark:border-zinc-800"
                >
                  <Copy size={13} /> Duplicar Nota
                </button>
              )}

              <button
                onClick={handleCopyLink}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-800 hover:bg-notion-hover font-medium border border-notion-border dark:border-zinc-800"
              >
                <Share2 size={13} /> Copiar Link
              </button>

              {onDelete && (
                <button
                  onClick={onDelete}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950 font-semibold border border-rose-200 dark:border-rose-900"
                >
                  <Trash2 size={13} /> Deletar Nota
                </button>
              )}
            </div>
          </div>

          {/* Attachments Section */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-notion-muted flex items-center gap-1">
              <Paperclip size={11} /> Anexos da Nota (0)
            </div>
            <div className="p-3 border border-dashed border-notion-border dark:border-zinc-800 rounded-lg text-[11px] text-notion-muted text-center italic">
              Arraste arquivos aqui para anexo rápido
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
