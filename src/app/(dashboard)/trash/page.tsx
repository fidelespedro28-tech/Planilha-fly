'use client';

import React from 'react';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { Trash2, RotateCcw, FileText } from 'lucide-react';

export default function TrashPage() {
  const { pages, restorePage } = useNotionStore();
  const trashedPages = pages.filter((p) => p.is_trashed);

  return (
    <div className="space-y-4">
      <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Trash2 size={20} className="text-rose-500" /> Lixeira
        </h1>
        <span className="text-xs text-notion-muted">{trashedPages.length} páginas na lixeira</span>
      </div>

      {trashedPages.length === 0 ? (
        <div className="py-12 text-center text-xs text-notion-muted italic border border-dashed border-notion-border rounded-xl">
          Nenhuma página na lixeira no momento.
        </div>
      ) : (
        <div className="space-y-2">
          {trashedPages.map((page) => (
            <div
              key={page.id}
              className="p-3 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-lg flex items-center justify-between"
            >
              <div className="flex items-center gap-2 text-xs">
                <span>{page.icon || '📄'}</span>
                <span className="font-semibold">{page.title || 'Sem Título'}</span>
              </div>

              <button
                onClick={() => restorePage(page.id)}
                className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded text-xs font-semibold flex items-center gap-1 hover:bg-emerald-100"
              >
                <RotateCcw size={12} /> Restaurar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
