'use client';

import React from 'react';
import { AlertTriangle, X, Trash2 } from 'lucide-react';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title?: string;
  description?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ConfirmDeleteModal({
  isOpen,
  title = 'Tem certeza que deseja excluir?',
  description = 'Esta ação moverá ou excluirá o item permanentemente. Não é possível desfazer.',
  onConfirm,
  onCancel,
  isLoading = false
}: ConfirmDeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-sm rounded-xl shadow-modal overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border-b border-rose-100 dark:border-rose-900/40 flex items-center justify-between">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
            <AlertTriangle size={18} /> Confirmar Exclusão
          </div>
          <button
            onClick={onCancel}
            className="p-1 rounded hover:bg-black/10 text-notion-muted transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-2">
          <h3 className="font-bold text-sm text-notion-text dark:text-notion-textDark">{title}</h3>
          <p className="text-xs text-notion-muted">{description}</p>
        </div>

        {/* Actions */}
        <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border-t border-notion-border dark:border-zinc-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-3.5 py-1.5 rounded-lg border border-notion-border text-xs font-semibold hover:bg-notion-hover dark:hover:bg-zinc-800 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-50"
          >
            <Trash2 size={14} /> {isLoading ? 'Excluindo...' : 'Sim, Excluir'}
          </button>
        </div>
      </div>
    </div>
  );
}
