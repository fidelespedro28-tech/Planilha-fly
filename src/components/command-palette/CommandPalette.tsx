'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { Search, Plus, Calendar, DollarSign, X, FileText, Zap, BookOpen } from 'lucide-react';
import Fuse from 'fuse.js';

export function CommandPalette() {
  const router = useRouter();

  // Optimized Shallow Selectors
  const pages = useNotionStore((s) => s.pages);
  const blocksMap = useNotionStore((s) => s.blocks);
  const isCommandPaletteOpen = useNotionStore((s) => s.isCommandPaletteOpen);
  const setCommandPaletteOpen = useNotionStore((s) => s.setCommandPaletteOpen);
  const setActivePageId = useNotionStore((s) => s.setActivePageId);
  const addPage = useNotionStore((s) => s.addPage);
  const setQuickCaptureOpen = useNotionStore((s) => s.setQuickCaptureOpen);

  const [query, setQuery] = useState('');

  // Handle Ctrl+K / Cmd+K and C keyboard shortcuts globally
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      } else if (
        e.key.toLowerCase() === 'c' &&
        !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)
      ) {
        e.preventDefault();
        setQuickCaptureOpen(true);
      } else if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setCommandPaletteOpen, setQuickCaptureOpen]);

  if (!isCommandPaletteOpen) return null;

  // Search Engine across page titles and block texts
  const searchItems = pages
    .filter((p) => !p.is_trashed)
    .map((p) => {
      const pageBlocks = blocksMap[p.id] || [];
      const blockText = pageBlocks.map((b) => b.content?.text || '').join(' ');
      return {
        id: p.id,
        title: p.title || 'Sem Título',
        icon: p.icon || '📄',
        type: p.type,
        snippet: blockText.substring(0, 100)
      };
    });

  const fuse = new Fuse(searchItems, {
    keys: ['title', 'snippet'],
    threshold: 0.4
  });

  const results = query.trim() ? fuse.search(query).map((res) => res.item) : searchItems;

  const handleSelectPage = (id: string) => {
    setActivePageId(id);
    setCommandPaletteOpen(false);
    router.push(`/page/${id}`);
  };

  const handleCreateNew = async () => {
    const newPage = await addPage({ title: query.trim() || 'Nova Anotação' });
    setCommandPaletteOpen(false);
    router.push(`/page/${newPage.id}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center pt-20 px-4">
      <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-xl rounded-xl shadow-modal overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Search Header */}
        <div className="p-3 border-b border-notion-border dark:border-zinc-800 flex items-center gap-3">
          <Search size={18} className="text-notion-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar anotações, agendas ou blocos..."
            className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-notion-muted text-notion-text dark:text-notion-textDark"
            autoFocus
          />
          <button
            onClick={() => setCommandPaletteOpen(false)}
            className="p-1 rounded hover:bg-notion-hover dark:hover:bg-zinc-800 text-notion-muted"
          >
            <X size={16} />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {query && (
            <button
              onClick={handleCreateNew}
              className="w-full flex items-center gap-2 px-3 py-2 rounded text-xs font-medium text-notion-accent hover:bg-notion-hover dark:hover:bg-zinc-800"
            >
              <Plus size={14} /> Criar nova página com &quot;{query}&quot;
            </button>
          )}

          {/* Direct Module Action Shortcuts */}
          <div className="text-[10px] font-bold uppercase tracking-wider text-notion-muted px-3 py-1">
            Módulos Rápidos (1-Clique)
          </div>
          <div className="grid grid-cols-2 gap-1 mb-2">
            <button
              onClick={() => {
                setCommandPaletteOpen(false);
                router.push('/notas');
              }}
              className="flex items-center gap-2 px-3 py-2 rounded text-xs hover:bg-notion-hover dark:hover:bg-zinc-800 text-left font-bold text-amber-600"
            >
              <BookOpen size={14} /> Anotações
            </button>
            <button
              onClick={() => {
                setCommandPaletteOpen(false);
                router.push('/agenda');
              }}
              className="flex items-center gap-2 px-3 py-2 rounded text-xs hover:bg-notion-hover dark:hover:bg-zinc-800 text-left text-blue-500"
            >
              <Calendar size={14} /> Agenda
            </button>
            <button
              onClick={() => {
                setCommandPaletteOpen(false);
                router.push('/financeiro');
              }}
              className="flex items-center gap-2 px-3 py-2 rounded text-xs hover:bg-notion-hover dark:hover:bg-zinc-800 text-left text-emerald-500"
            >
              <DollarSign size={14} /> Financeiro (Olho 👁️)
            </button>
            <button
              onClick={() => {
                setCommandPaletteOpen(false);
                setQuickCaptureOpen(true);
              }}
              className="flex items-center gap-2 px-3 py-2 rounded text-xs hover:bg-notion-hover dark:hover:bg-zinc-800 text-left text-amber-500"
            >
              <Zap size={14} /> Nota Rápida (C)
            </button>
          </div>

          <div className="text-[10px] font-bold uppercase tracking-wider text-notion-muted px-3 py-1">
            Páginas ({results.length})
          </div>

          {results.map((item) => (
            <button
              key={item.id}
              onClick={() => handleSelectPage(item.id)}
              className="w-full flex items-center justify-between px-3 py-2 rounded text-xs hover:bg-notion-hover dark:hover:bg-zinc-800 text-left"
            >
              <div className="flex items-center gap-2 truncate">
                <span className="text-sm">{item.icon}</span>
                <div>
                  <div className="font-medium text-notion-text dark:text-notion-textDark">{item.title}</div>
                  {item.snippet && <div className="text-[11px] text-notion-muted truncate">{item.snippet}</div>}
                </div>
              </div>
              <FileText size={14} className="text-notion-muted opacity-50" />
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="p-2 border-t border-notion-border dark:border-zinc-800 text-[11px] text-notion-muted flex items-center justify-between px-3 bg-zinc-50 dark:bg-zinc-950">
          <span>Navegue com setas ou clique</span>
          <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 text-[10px]">
            ESC para fechar
          </kbd>
        </div>
      </div>
    </div>
  );
}
