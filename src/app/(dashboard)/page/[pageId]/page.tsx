'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { BlockEditor } from '@/components/editor/BlockEditor';
import { DatabaseView } from '@/components/database/DatabaseView';
import { PageProperties } from '@/components/editor/PageProperties';
import { PageInfoSidebar } from '@/components/editor/PageInfoSidebar';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { toast } from 'sonner';
import { Star, Trash2, Copy, ArrowLeft } from 'lucide-react';

export default function DynamicPage() {
  const params = useParams();
  const router = useRouter();
  const pageId = params?.pageId as string;

  // Optimized Shallow Selectors
  const pages = useNotionStore((s) => s.pages);
  const blocksMap = useNotionStore((s) => s.blocks);
  const updatePage = useNotionStore((s) => s.updatePage);
  const addPage = useNotionStore((s) => s.addPage);
  const toggleFavoritePage = useNotionStore((s) => s.toggleFavoritePage);
  const deletePage = useNotionStore((s) => s.deletePage);

  const currentPage = pages.find((p) => p.id === pageId);

  const [title, setTitle] = useState(currentPage?.title || 'Sem Título');
  const [icon, setIcon] = useState(currentPage?.icon || '📄');
  const [wordCount, setWordCount] = useState(0);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  if (!currentPage) {
    return (
      <div className="py-20 text-center text-xs text-notion-muted">
        Página não encontrada ou excluída.
      </div>
    );
  }

  const handleTitleBlur = () => {
    updatePage(pageId, { title });
  };

  const handleIconChange = (newIcon: string) => {
    setIcon(newIcon);
    updatePage(pageId, { icon: newIcon });
  };

  const handleUpdateProperties = (key: string, value: any) => {
    const currentProps = currentPage.content?.properties || {};
    updatePage(pageId, {
      content: {
        ...currentPage.content,
        properties: { ...currentProps, [key]: value }
      }
    });
    toast.success('Propriedades da nota salvas!');
  };

  const handleDuplicate = async () => {
    const dup = await addPage({
      title: `${currentPage.title} (Cópia)`,
      icon: currentPage.icon,
      type: currentPage.type
    });
    toast.success('Página duplicada!');
    router.push(`/page/${dup.id}`);
  };

  const handleConfirmDelete = async () => {
    await deletePage(pageId);
    setIsDeleteModalOpen(false);
    toast.success('Página movida para a Lixeira!');
    router.push('/notas');
  };

  // Calculate task counts
  const pageBlocks = blocksMap[pageId] || [];
  const todoBlocks = pageBlocks.filter((b) => b.type === 'to_do');
  const completedTasks = todoBlocks.filter((b) => !!b.content?.checked).length;

  return (
    <div className="flex relative">
      {/* Main Page Canvas */}
      <div className="flex-1 space-y-5 animate-in fade-in duration-150 pr-2">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between text-xs text-notion-muted">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1 hover:text-black dark:hover:text-white font-medium"
          >
            <ArrowLeft size={14} /> Voltar
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDuplicate}
              className="p-1.5 rounded hover:bg-notion-hover flex items-center gap-1"
            >
              <Copy size={13} /> Duplicar
            </button>
            <button
              onClick={() => toggleFavoritePage(pageId)}
              className={`p-1.5 rounded hover:bg-notion-hover flex items-center gap-1 ${
                currentPage.is_favorite ? 'text-amber-500' : ''
              }`}
            >
              <Star size={13} className={currentPage.is_favorite ? 'fill-amber-500' : ''} />
              <span>{currentPage.is_favorite ? 'Favoritado' : 'Favoritar'}</span>
            </button>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="p-1.5 rounded hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-500 flex items-center gap-1 font-semibold"
            >
              <Trash2 size={13} /> Deletar
            </button>
          </div>
        </div>

        {/* Cover Image Placeholder */}
        {currentPage.cover_url && (
          <div className="h-44 w-full rounded-xl overflow-hidden mb-2 border border-notion-border dark:border-zinc-800">
            <img src={currentPage.cover_url} alt="Cover" className="w-full h-full object-cover" />
          </div>
        )}

        {/* Title & Icon Input */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {['📄', '🚀', '⭐', '💡', '🔥', '🎯', '🤝', '💵', '🎮'].map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleIconChange(emoji)}
                className={`p-1 rounded hover:bg-notion-hover text-base transition-transform ${
                  icon === emoji ? 'scale-125 font-bold' : ''
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <span className="text-4xl select-none">{icon}</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
              placeholder="Sem título..."
              className="w-full text-3xl font-extrabold bg-transparent outline-none text-notion-text dark:text-notion-textDark placeholder:text-notion-muted"
            />
          </div>
        </div>

        {/* Rich Properties Bar (Notion Premium) */}
        <PageProperties
          properties={currentPage.content?.properties || {}}
          onUpdateProperty={handleUpdateProperties}
          blocksCount={pageBlocks.length}
          completedTasksCount={completedTasks}
          totalTasksCount={todoBlocks.length}
        />

        {/* Content depending on Page Type */}
        {currentPage.type === 'finance' ? (
          <DatabaseView title={title} isFinance={true} />
        ) : currentPage.type === 'database' ? (
          <DatabaseView title={title} isFinance={false} />
        ) : (
          <BlockEditor pageId={pageId} onWordCountChange={setWordCount} />
        )}
      </div>

      {/* Right Info Panel Sidebar */}
      <PageInfoSidebar
        page={currentPage}
        wordCount={wordCount}
        onDuplicate={handleDuplicate}
        onFavorite={() => toggleFavoritePage(pageId)}
        onDelete={() => setIsDeleteModalOpen(true)}
      />

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        title="Mover esta página para a Lixeira?"
        description="A página poderá ser restaurada a qualquer momento na Lixeira."
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
}
