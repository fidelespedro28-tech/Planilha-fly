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
      title: 'Nova Anotação',
      icon: '📝',
      type: 'doc'
    });
    toast.success('Nova anotação criada!');
    router.push(`/page/${newPage.id}`);
  };

  const handleDuplicate = async (page: Page) => {
    const newPage = await addPage({
      title: `${page.title} (Cópia)`,
      icon: page.icon,
      type: page.type
    });
    toast.success('Anotação duplicada!');
    router.push(`/page/${newPage.id}`);
  };

  const handleConfirmDelete = async () => {
    if (!deletingPageId) return;
    await deletePage(deletingPageId);
    setDeletingPageId(null);
    toast.success('Anotação movida para a Lixeira!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-4 bg-zinc-900 text-white dark:bg-zinc-800/90 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-zinc-800">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <BookOpen size={20} className="text-amber-400" /> Central de Anotações
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Gerencie documentos, pautas e notas estratégicas com filtros por status e visualização em 1 clique.
          </p>
        </div>

        <button
          onClick={handleCreateNewNote}
          className="w-full sm:w-auto px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 min-h-[44px]"
        >
          <Plus size={16} /> Nova Anotação
        </button>
      </div>

      {/* Filters & View Switcher */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-notion-border dark:border-zinc-800 pb-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg">
            <button
              onClick={() => setActiveView('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-medium transition-colors min-h-[36px] ${
                activeView === 'grid' ? 'bg-white dark:bg-zinc-900 shadow-xs text-notion-text dark:text-white font-bold' : 'text-notion-muted'
              }`}
            >
              <LayoutGrid size={14} /> Grade
            </button>
            <button
              onClick={() => setActiveView('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-medium transition-colors min-h-[36px] ${
                activeView === 'table' ? 'bg-white dark:bg-zinc-900 shadow-xs text-notion-text dark:text-white font-bold' : 'text-notion-muted'
              }`}
            >
              <ListIcon size={14} /> Tabela
            </button>
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-medium min-h-[44px]"
          >
            <option value="todos">Todas Categorias</option>
            <option value="trabalho">💼 Trabalho</option>
            <option value="pessoal">👤 Pessoal</option>
            <option value="estudo">📚 Estudo</option>
            <option value="reuniao">🤝 Reunião</option>
          </select>
        </div>

        <div className="relative w-full sm:w-auto">
          <Search size={14} className="absolute left-3 top-3.5 text-notion-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar anotação..."
            className="w-full sm:w-56 pl-8 pr-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none min-h-[44px]"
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
                      deleteTitle="Mover anotação para a Lixeira?"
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
                <th className="p-3 text-right">Ações</th>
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
                      deleteTitle="Mover anotação para a Lixeira?"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* QUICK PEEK MODAL */}
      {peekPage && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-[95vw] sm:max-w-lg rounded-xl shadow-modal overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-3 bg-zinc-900 text-white flex items-center justify-between font-bold text-xs">
              <span className="flex items-center gap-1.5">
                <Eye size={16} className="text-amber-400" /> Pré-visualização Rápida
              </span>
              <button onClick={() => setPeekPage(null)} className="p-1.5 hover:bg-white/20 rounded min-h-[44px] min-w-[44px]">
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
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs rounded-lg min-h-[44px]"
              >
                Abrir Documento Completo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!deletingPageId}
        title="Mover anotação para a Lixeira?"
        description="A nota deixará de aparecer na sua listagem mas poderá ser restaurada depois."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingPageId(null)}
      />
    </div>
  );
}
