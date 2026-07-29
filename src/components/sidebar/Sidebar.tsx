'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { RowActions } from '@/components/ui/RowActions';
import { toast } from 'sonner';
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Trash2,
  Star,
  Search,
  Zap,
  Calendar,
  DollarSign,
  Users,
  Target,
  Sun,
  Moon,
  X,
  BookOpen
} from 'lucide-react';
import { Page } from '@/types';

export function Sidebar() {
  const router = useRouter();

  // Optimized Shallow Zustand Selectors
  const pages = useNotionStore((s) => s.pages);
  const activePageId = useNotionStore((s) => s.activePageId);
  const setActivePageId = useNotionStore((s) => s.setActivePageId);
  const addPage = useNotionStore((s) => s.addPage);
  const deletePage = useNotionStore((s) => s.deletePage);
  const toggleFavoritePage = useNotionStore((s) => s.toggleFavoritePage);
  const isSidebarOpen = useNotionStore((s) => s.isSidebarOpen);
  const setSidebarOpen = useNotionStore((s) => s.setSidebarOpen);
  const setCommandPaletteOpen = useNotionStore((s) => s.setCommandPaletteOpen);
  const setQuickCaptureOpen = useNotionStore((s) => s.setQuickCaptureOpen);
  const quickInbox = useNotionStore((s) => s.quickInbox);
  const theme = useNotionStore((s) => s.theme);
  const toggleTheme = useNotionStore((s) => s.toggleTheme);

  const [expandedPages, setExpandedPages] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedPages((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreatePage = async (parentId?: string) => {
    const newPage = await addPage({ title: 'Nova Anotação', parent_id: parentId });
    toast.success('Nova página criada!');
    router.push(`/page/${newPage.id}`);
  };

  const handleDuplicatePage = async (page: Page) => {
    const newPage = await addPage({
      title: `${page.title} (Cópia)`,
      icon: page.icon,
      type: page.type,
      parent_id: page.parent_id
    });
    toast.success('Página duplicada!');
    router.push(`/page/${newPage.id}`);
  };

  const handleDeletePage = async (id: string) => {
    await deletePage(id);
    toast.success('Página movida para a Lixeira!');
  };

  const activePages = pages.filter((p) => !p.is_trashed);
  const favoritePages = activePages.filter((p) => p.is_favorite);
  const rootPages = activePages.filter((p) => !p.parent_id);

  return (
    <>
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/40 z-30 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-notion-sidebar dark:bg-notion-sidebarDark border-r border-notion-border dark:border-notion-borderDark flex flex-col transition-transform duration-200 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 md:w-64'
        }`}
      >
        {/* Workspace Header */}
        <div className="h-12 px-3 flex items-center justify-between border-b border-notion-border dark:border-notion-borderDark">
          <div className="flex items-center gap-2 font-semibold text-sm truncate">
            <span className="w-6 h-6 rounded bg-notion-text text-white dark:bg-white dark:text-black flex items-center justify-center text-xs font-bold">
              N
            </span>
            <span className="truncate">Crazy Style Workspace</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded hover:bg-notion-hover dark:hover:bg-notion-hoverDark text-notion-muted"
              title="Alternar Tema"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1.5 rounded hover:bg-notion-hover text-notion-muted"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Quick Actions (1-Click Crazy Style) */}
        <div className="p-2 space-y-0.5 border-b border-notion-border dark:border-notion-borderDark">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded text-xs text-notion-muted hover:bg-notion-hover dark:hover:bg-notion-hoverDark"
          >
            <span className="flex items-center gap-2">
              <Search size={14} /> Busca Global
            </span>
            <kbd className="bg-white dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 px-1.5 py-0.5 rounded text-[10px]">
              Ctrl+K
            </kbd>
          </button>

          <button
            onClick={() => setQuickCaptureOpen(true)}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded text-xs text-notion-muted hover:bg-notion-hover dark:hover:bg-notion-hoverDark"
          >
            <span className="flex items-center gap-2">
              <Zap size={14} className="text-amber-500" /> Nota Rápida
            </span>
            <span className="flex items-center gap-1">
              {quickInbox.length > 0 && (
                <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {quickInbox.length}
                </span>
              )}
              <kbd className="bg-white dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 px-1.5 py-0.5 rounded text-[10px]">
                C
              </kbd>
            </span>
          </button>

          <button
            onClick={() => handleCreatePage()}
            className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs font-medium text-notion-accent hover:bg-notion-hover dark:hover:bg-notion-hoverDark"
          >
            <Plus size={14} /> + Nova Página
          </button>
        </div>

        {/* Dedicated Fast Links */}
        <div className="px-2 py-2 border-b border-notion-border dark:border-notion-borderDark space-y-0.5">
          <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-notion-muted">
            Módulos Rápidos
          </div>
          <Link
            href="/notas"
            className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-notion-hover dark:hover:bg-notion-hoverDark font-bold text-amber-600 dark:text-amber-400"
          >
            <BookOpen size={14} /> Central Anotações
          </Link>
          <Link
            href="/agenda"
            onClick={() => setActivePageId('agenda-page')}
            className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-notion-hover dark:hover:bg-notion-hoverDark"
          >
            <Calendar size={14} className="text-blue-500" /> Agenda & Calendário
          </Link>
          <Link
            href="/financeiro"
            onClick={() => setActivePageId('finance-page')}
            className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-notion-hover dark:hover:bg-notion-hoverDark"
          >
            <DollarSign size={14} className="text-emerald-500" /> Financeiro (Olho 👁️)
          </Link>
          <Link
            href="/reunioes"
            onClick={() => setActivePageId('reunioes-page')}
            className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-notion-hover dark:hover:bg-notion-hoverDark"
          >
            <Users size={14} className="text-purple-500" /> Central Reuniões
          </Link>
          <Link
            href="/rotinas"
            onClick={() => setActivePageId('rotinas-page')}
            className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-notion-hover dark:hover:bg-notion-hoverDark"
          >
            <Target size={14} className="text-rose-500" /> Rotinas & Hábitos
          </Link>
        </div>

        {/* Navigation Page Tree */}
        <div className="flex-1 overflow-y-auto p-2 space-y-4">
          {/* Favorites */}
          {favoritePages.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-notion-muted flex items-center gap-1">
                <Star size={12} className="text-amber-400 fill-amber-400" /> Favoritos
              </div>
              <div className="space-y-0.5 mt-1">
                {favoritePages.map((page) => (
                  <PageTreeItem
                    key={page.id}
                    page={page}
                    activePageId={activePageId}
                    expandedPages={expandedPages}
                    toggleExpand={toggleExpand}
                    onSelect={(id) => {
                      setActivePageId(id);
                      router.push(`/page/${id}`);
                    }}
                    onAddSubPage={handleCreatePage}
                    onDuplicate={handleDuplicatePage}
                    onToggleFavorite={toggleFavoritePage}
                    onDelete={handleDeletePage}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Workspace Pages */}
          <div>
            <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-notion-muted flex items-center justify-between">
              <span>Páginas</span>
              <button
                onClick={() => handleCreatePage()}
                className="p-0.5 rounded hover:bg-notion-hover dark:hover:bg-notion-hoverDark"
                title="Criar página"
              >
                <Plus size={12} />
              </button>
            </div>

            <div className="space-y-0.5 mt-1">
              {rootPages.map((page) => (
                <PageTreeItem
                  key={page.id}
                  page={page}
                  activePageId={activePageId}
                  expandedPages={expandedPages}
                  toggleExpand={toggleExpand}
                  onSelect={(id) => {
                    setActivePageId(id);
                    router.push(`/page/${id}`);
                  }}
                  onAddSubPage={handleCreatePage}
                  onDuplicate={handleDuplicatePage}
                  onToggleFavorite={toggleFavoritePage}
                  onDelete={handleDeletePage}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-2 border-t border-notion-border dark:border-notion-borderDark">
          <Link
            href="/trash"
            className="flex items-center gap-2 px-2 py-1.5 rounded text-xs text-notion-muted hover:bg-notion-hover dark:hover:bg-notion-hoverDark"
          >
            <Trash2 size={14} /> Lixeira
          </Link>
        </div>
      </aside>
    </>
  );
}

// Subcomponent for Infinite Nested Pages
interface PageTreeItemProps {
  page: Page;
  activePageId: string | null;
  expandedPages: Record<string, boolean>;
  toggleExpand: (id: string, e: React.MouseEvent) => void;
  onSelect: (id: string) => void;
  onAddSubPage: (parentId: string) => void;
  onDuplicate: (page: Page) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
}

function PageTreeItem({
  page,
  activePageId,
  expandedPages,
  toggleExpand,
  onSelect,
  onAddSubPage,
  onDuplicate,
  onToggleFavorite,
  onDelete
}: PageTreeItemProps) {
  const pages = useNotionStore((s) => s.pages);
  const childPages = pages.filter((p) => p.parent_id === page.id && !p.is_trashed);
  const isExpanded = expandedPages[page.id];
  const isActive = activePageId === page.id;

  return (
    <div>
      <div
        onClick={() => onSelect(page.id)}
        className={`group flex items-center justify-between px-2 py-1 rounded text-xs cursor-pointer select-none transition-colors ${
          isActive
            ? 'bg-notion-hover dark:bg-notion-hoverDark font-medium text-notion-text dark:text-notion-textDark'
            : 'text-notion-muted hover:bg-notion-hover dark:hover:bg-notion-hoverDark'
        }`}
      >
        <div className="flex items-center gap-1.5 truncate">
          {childPages.length > 0 ? (
            <button
              onClick={(e) => toggleExpand(page.id, e)}
              className="p-0.5 hover:bg-black/5 dark:hover:bg-white/10 rounded"
            >
              {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            </button>
          ) : (
            <span className="w-3" />
          )}

          <span>{page.icon || '📄'}</span>
          <span className="truncate">{page.title || 'Sem Título'}</span>
        </div>

        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddSubPage(page.id);
            }}
            className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10"
            title="Criar sub-página"
          >
            <Plus size={11} />
          </button>
          <RowActions
            onDuplicate={() => onDuplicate(page)}
            onFavorite={() => onToggleFavorite(page.id)}
            isFavorite={page.is_favorite}
            onDelete={() => onDelete(page.id)}
            deleteTitle="Mover página para a Lixeira?"
            compact={true}
          />
        </div>
      </div>

      {isExpanded && childPages.length > 0 && (
        <div className="pl-3 mt-0.5 space-y-0.5 border-l border-notion-border dark:border-notion-borderDark ml-2">
          {childPages.map((child) => (
            <PageTreeItem
              key={child.id}
              page={child}
              activePageId={activePageId}
              expandedPages={expandedPages}
              toggleExpand={toggleExpand}
              onSelect={onSelect}
              onAddSubPage={onAddSubPage}
              onDuplicate={onDuplicate}
              onToggleFavorite={onToggleFavorite}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
