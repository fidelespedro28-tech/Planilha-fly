'use client';

import React, { useState } from 'react';
import { Eye, Edit3, Copy, Star, Trash2, MoreVertical } from 'lucide-react';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface RowActionsProps {
  onEyePeek?: () => void;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onFavorite?: () => void;
  isFavorite?: boolean;
  onDelete: () => void;
  deleteTitle?: string;
  compact?: boolean;
}

export function RowActions({
  onEyePeek,
  onEdit,
  onDuplicate,
  onFavorite,
  isFavorite = false,
  onDelete,
  deleteTitle = 'Excluir Item',
  compact = false
}: RowActionsProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsConfirmOpen(true);
    setIsMenuOpen(false);
  };

  const handleConfirmDelete = () => {
    onDelete();
    setIsConfirmOpen(false);
  };

  return (
    <>
      {compact ? (
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1 rounded hover:bg-notion-hover dark:hover:bg-zinc-800 text-notion-muted transition-colors"
            title="Mais ações"
          >
            <MoreVertical size={14} />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-full mt-1 z-30 w-36 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-lg shadow-popover p-1 space-y-0.5 animate-in fade-in zoom-in-95 duration-100">
              {onEyePeek && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    onEyePeek();
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-notion-hover dark:hover:bg-zinc-800 text-left text-cyan-600 dark:text-cyan-400 font-medium"
                >
                  <Eye size={12} /> Ver Detalhes (👁️)
                </button>
              )}
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    onEdit();
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-notion-hover dark:hover:bg-zinc-800 text-left"
                >
                  <Edit3 size={12} /> Editar
                </button>
              )}
              {onDuplicate && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    onDuplicate();
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-notion-hover dark:hover:bg-zinc-800 text-left"
                >
                  <Copy size={12} /> Duplicar
                </button>
              )}
              {onFavorite && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    onFavorite();
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-notion-hover dark:hover:bg-zinc-800 text-left text-amber-500"
                >
                  <Star size={12} className={isFavorite ? 'fill-amber-500' : ''} />
                  {isFavorite ? 'Remover Favorito' : 'Favoritar'}
                </button>
              )}
              <button
                onClick={handleDeleteClick}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-rose-50 dark:hover:bg-rose-950/50 text-left text-rose-600 dark:text-rose-400 font-medium"
              >
                <Trash2 size={12} /> Deletar
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-1">
          {onEyePeek && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEyePeek();
              }}
              className="p-1 rounded bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 hover:scale-105 transition-transform"
              title="Visualização rápida (👁️)"
            >
              <Eye size={13} />
            </button>
          )}
          {onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-1 rounded hover:bg-notion-hover dark:hover:bg-zinc-800 text-notion-muted hover:text-black dark:hover:text-white transition-colors"
              title="Editar"
            >
              <Edit3 size={13} />
            </button>
          )}
          {onDuplicate && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate();
              }}
              className="p-1 rounded hover:bg-notion-hover dark:hover:bg-zinc-800 text-notion-muted hover:text-black dark:hover:text-white transition-colors"
              title="Duplicar"
            >
              <Copy size={13} />
            </button>
          )}
          {onFavorite && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFavorite();
              }}
              className="p-1 rounded hover:bg-notion-hover dark:hover:bg-zinc-800 text-amber-500 transition-colors"
              title="Favoritar"
            >
              <Star size={13} className={isFavorite ? 'fill-amber-500' : ''} />
            </button>
          )}
          <button
            onClick={handleDeleteClick}
            className="p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-500 transition-colors"
            title="Deletar"
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={isConfirmOpen}
        title={deleteTitle}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
}
