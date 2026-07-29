'use client';

import React, { useState } from 'react';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { toast } from 'sonner';
import { Trash2, RotateCcw, XCircle } from 'lucide-react';

export default function TrashPage() {
  // Optimized Shallow Selectors
  const pages = useNotionStore((s) => s.pages);
  const restorePage = useNotionStore((s) => s.restorePage);
  const permanentDeletePage = useNotionStore((s) => s.permanentDeletePage);

  const trashedPages = pages.filter((p) => p.is_trashed);
  const [permanentDeletingId, setPermanentDeletingId] = useState<string | null>(null);

  const handleRestore = async (id: string) => {
    await restorePage(id);
    toast.success('Página restaurada com sucesso!');
  };

  const handleConfirmPermanentDelete = async () => {
    if (!permanentDeletingId) return;
    await permanentDeletePage(permanentDeletingId);
    setPermanentDeletingId(null);
    toast.success('Página excluída permanentemente!');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Header Banner */}
      <div className="p-4 bg-zinc-900 text-white dark:bg-zinc-800 rounded-xl flex items-center justify-between shadow-notion border border-zinc-800">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Trash2 size={20} className="text-rose-400" /> Lixeira do Workspace
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Itens nesta lista podem ser restaurados a qualquer momento ou apagados permanentemente.
          </p>
        </div>

        <span className="px-3 py-1 bg-zinc-800 text-zinc-300 border border-zinc-700 rounded-full text-xs font-bold">
          {trashedPages.length} item(s)
        </span>
      </div>

      {/* Trashed Items List */}
      {trashedPages.length === 0 ? (
        <div className="py-16 border border-dashed border-notion-border dark:border-zinc-800 rounded-xl text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full bg-zinc-100 dark:bg-zinc-800 text-notion-muted flex items-center justify-center">
            <Trash2 size={20} />
          </div>
          <h3 className="font-bold text-sm">Sua lixeira está vazia</h3>
          <p className="text-xs text-notion-muted">Nenhum item foi excluído recentemente.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {trashedPages.map((page) => (
            <div
              key={page.id}
              className="p-3 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs hover:border-zinc-400 transition-colors"
            >
              <div className="flex items-center gap-2.5 truncate">
                <span className="text-xl select-none">{page.icon || '📄'}</span>
                <div>
                  <h4 className="font-bold text-xs text-notion-text dark:text-notion-textDark truncate">
                    {page.title || 'Sem Título'}
                  </h4>
                  <span className="text-[10px] text-notion-muted">
                    Excluído em: {new Date(page.updated_at).toLocaleString('pt-BR')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => handleRestore(page.id)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 font-bold text-xs flex items-center gap-1 border border-emerald-200 dark:border-emerald-900 hover:bg-emerald-100 transition-colors min-h-[44px]"
                >
                  <RotateCcw size={14} /> Restaurar
                </button>

                <button
                  onClick={() => setPermanentDeletingId(page.id)}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 font-bold text-xs flex items-center gap-1 border border-rose-200 dark:border-rose-900 hover:bg-rose-100 transition-colors min-h-[44px]"
                >
                  <XCircle size={14} /> Excluir Definitivo
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CONFIRM PERMANENT DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!permanentDeletingId}
        title="Excluir este item permanentemente?"
        description="Esta ação removerá completamente o registro do banco de dados e não poderá ser desfeita."
        onConfirm={handleConfirmPermanentDelete}
        onCancel={() => setPermanentDeletingId(null)}
      />
    </div>
  );
}
