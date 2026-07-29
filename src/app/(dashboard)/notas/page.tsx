'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { RowActions } from '@/components/ui/RowActions';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { toast } from 'sonner';
import {
  BookOpen,
  Plus,
  Search,
  LayoutGrid,
  List as ListIcon,
  Eye,
  Star,
  Clock,
  X
} from 'lucide-react';
import { Page } from '@/types';

export default function NotasPage() {
  const router = useRouter();

  // Optimized Shallow Selectors
  const pages = useNotionStore((s) => s.pages);
  const addPage = useNotionStore((s) => s.addPage);
  const deletePage = useNotionStore((s) => s.deletePage);
  const toggleFavoritePage = useNotionStore((s) => s.toggleFavoritePage);

  const [activeView, setActiveView] = useState<'grid' | 'table'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('todos');
  const [filterStatus, setFilterStatus] = useState<string>('todos');

  const [peekPage, setPeekPage] = useState<Page | null>(null);
  const [deletingPageId, setDeletingPageId] = useState<string | null>(null);

  // Active note pages
  const notePages = useMemo(() => {
    return pages.filter((p) => !p.is_trashed);
  }, [pages]);

  const filteredPages = useMemo(() => {
    return notePages.filter((p) => {
      const matchesSearch = (p.title || '').toLowerCase().includes(searchTerm.toLowerCase());
      const pCategory = p.content?.properties?.category || 'trabalho';
      const pStatus = p.content?.properties?.status || 'em_andamento';

      const matchesCat = filterCategory === 'todos' || pCategory === filterCategory;
      const matchesStat = filterStatus === 'todos' || pStatus === filterStatus;

      return matchesSearch && matchesCat && matchesStat;
    });
  }, [notePages, searchTerm, filterCategory, filterStatus]);

  const handleCreateNewNote = async () => {
    const newPage = await addPage({
      title: 'Nova Nota Executiva',
      icon: '📝',
      type: 'doc'
    });
    toast.success('Nova nota criada!');
    router.push(`/page/${newPage.id}`);
  };

  const handleDuplicate = async (page: Page) => {
    const newPage = await addPage({
      title: `${page.title} (Cópia)`,
      icon: page.icon,
      type: page.type
    });
    toast.success('Nota duplicada!');
    router.push(`/page/${newPage.id}`);
  };

  const handleConfirmDelete = async () => {
    if (!deletingPageId) return;
    await deletePage(deletingPageId);
    setDeletingPageId(null);
    toast.success('Nota movida para a Lixeira!');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl text-white flex items-center justify-between shadow-notion">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <BookOpen size={22} /> Central de Anotações Executivas (Notion Premium)
          </h1>
          <p className="text-xs opacity-90 mt-0.5">
            Organize suas notas por status, prioridades e tags. Visualização rápida 👁️ sem sair da tela.
          </p>
        </div>

        <button
          onClick={handleCreateNewNote}
          className="px-4 py-2 bg-white text-amber-700 font-extrabold text-xs rounded-lg shadow hover:bg-zinc-100 transition-colors flex items-center gap-1.5"
        >
          <Plus size={16} /> Nova Nota
        </button>
      </div>

      {/* Filters & View Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-notion-border dark:border-zinc-800 pb-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg">
            <button
              onClick={() => setActiveView('grid')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded font-medium transition-colors ${
                activeView === 'grid' ? 'bg-white dark:bg-zinc-900 shadow-xs text-notion-text dark:text-white' : 'text-notion-muted'
              }`}
            >
              <LayoutGrid size={14} /> Grade
            </button>
            <button
              onClick={() => setActiveView('table')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded font-medium transition-colors ${
                activeView === 'table' ? 'bg-white dark:bg-zinc-900 shadow-xs text-notion-text dark:text-white' : 'text-notion-muted'
              }`}
            >
              <ListIcon size={14} /> Tabela
            </button>
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-medium"
          >
            <option value="todos">Todas Categorias</option>
            <option value="trabalho">💼 Trabalho</option>
            <option value="pessoal">👤 Pessoal</option>
            <option value="estudo">📚 Estudo</option>
            <option value="reuniao">🤝 Reunião</option>
          </select>
        </div>

        <div className="relative w-full sm:w-auto">
          <Search size={14} className="absolute left-2.5 top-2 text-notion-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar nas anotações..."
            className="w-full sm:w-48 pl-8 pr-3 py-1 text-xs bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none"
          />
        </div>
      </div>

      {/* CARDS GRID VIEW */}
      {activeView === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredPages.map((page) => (
            <div
              key={page.id}
              onClick={() => router.push(`/page/${page.id}`)}
              className="p-4 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl shadow-xs space-y-3 hover:border-amber-500 transition-colors cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <span className="text-2xl select-none">{page.icon || '📄'}</span>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <RowActions
                      onEyePeek={() => setPeekPage(page)}
                      onEdit={() => router.push(`/page/${page.id}`)}
                      onDuplicate={() => handleDuplicate(page)}
                      onFavorite={() => toggleFavoritePage(page.id)}
                      isFavorite={page.is_favorite}
                      onDelete={() => setDeletingPageId(page.id)}
                      deleteTitle="Mover nota para a Lixeira?"
                    />
                  </div>
                </div>

                <h3 className="font-bold text-sm text-notion-text dark:text-notion-textDark group-hover:text-amber-600 transition-colors">
                  {page.title || 'Sem Título'}
                </h3>
              </div>

              <div className="pt-3 border-t border-notion-border dark:border-zinc-800 flex items-center justify-between text-[11px] text-notion-muted">
                <span className="flex items-center gap-1">
                  <Clock size={12} /> {new Date(page.updated_at).toLocaleDateString('pt-BR')}
                </span>
                <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-semibold text-[10px]">
                  {page.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TABLE VIEW */}
      {activeView === 'table' && (
        <div className="overflow-x-auto border border-notion-border dark:border-zinc-800 rounded-xl shadow-notion">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-100 dark:bg-zinc-800/80 text-notion-muted border-b border-notion-border dark:border-zinc-700 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-3">Título</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Última Edição</th>
                <th className="p-3 text-right">Ações (CRUD Complete)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-notion-border dark:divide-zinc-800 bg-white dark:bg-zinc-900">
              {filteredPages.map((page) => (
                <tr
                  key={page.id}
                  onClick={() => router.push(`/page/${page.id}`)}
                  className="hover:bg-notion-hover dark:hover:bg-zinc-800/50 transition-colors cursor-pointer group"
                >
                  <td className="p-3 font-semibold text-notion-text dark:text-notion-textDark flex items-center gap-2">
                    <span>{page.icon || '📄'}</span>
                    <span>{page.title || 'Sem Título'}</span>
                  </td>
                  <td className="p-3 text-notion-muted">{page.type}</td>
                  <td className="p-3 text-notion-muted">{new Date(page.updated_at).toLocaleDateString('pt-BR')}</td>
                  <td className="p-3 text-right">
                    <RowActions
                      onEyePeek={() => setPeekPage(page)}
                      onEdit={() => router.push(`/page/${page.id}`)}
                      onDuplicate={() => handleDuplicate(page)}
                      onFavorite={() => toggleFavoritePage(page.id)}
                      isFavorite={page.is_favorite}
                      onDelete={() => setDeletingPageId(page.id)}
                      deleteTitle="Mover nota para a Lixeira?"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* QUICK PEEK MODAL (Crazy Style 👁️) */}
      {peekPage && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-lg rounded-xl shadow-modal overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-3 bg-amber-500 text-white flex items-center justify-between font-bold text-xs">
              <span className="flex items-center gap-1.5">
                <Eye size={16} /> Previsão Rápida da Nota (👁️)
              </span>
              <button onClick={() => setPeekPage(null)} className="p-1 hover:bg-white/20 rounded">
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-2xl select-none">
                <span>{peekPage.icon || '📄'}</span>
                <h2 className="text-xl font-bold">{peekPage.title || 'Sem Título'}</h2>
              </div>
              <p className="text-xs text-notion-muted">
                Tipo: <strong className="uppercase">{peekPage.type}</strong> | Editado em:{' '}
                {new Date(peekPage.updated_at).toLocaleString('pt-BR')}
              </p>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border-t border-notion-border flex justify-end gap-2">
              <button
                onClick={() => {
                  setPeekPage(null);
                  router.push(`/page/${peekPage.id}`);
                }}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg"
              >
                Abrir Nota Completa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!deletingPageId}
        title="Mover nota para a Lixeira?"
        description="A nota deixará de aparecer na sua listagem mas poderá ser restaurada depois."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingPageId(null)}
      />
    </div>
  );
}
