'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { Block, BlockType } from '@/types';
import { sanitizeContent } from '@/lib/utils/sanitizer';
import {
  GripVertical,
  Plus,
  Trash2,
  Heading1,
  Heading2,
  Heading3,
  CheckSquare,
  List,
  ListOrdered,
  ChevronRight,
  ChevronDown,
  Quote,
  AlertCircle,
  Code,
  Image as ImageIcon,
  Minus,
  Sparkles,
  Bold,
  Italic,
  Link as LinkIcon,
  Check,
  Copy,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';

interface BlockEditorProps {
  pageId: string;
  onWordCountChange?: (count: number) => void;
}

const CATEGORIZED_BLOCKS = [
  {
    category: 'Básicos',
    items: [
      { type: 'paragraph', label: 'Texto Simples', icon: <Sparkles size={14} /> },
      { type: 'h1', label: 'Título 1', icon: <Heading1 size={14} /> },
      { type: 'h2', label: 'Título 2', icon: <Heading2 size={14} /> },
      { type: 'h3', label: 'Título 3', icon: <Heading3 size={14} /> },
      { type: 'to_do', label: 'Lista de Tarefas (To-do)', icon: <CheckSquare size={14} /> },
      { type: 'bulleted_list', label: 'Lista com Marcadores', icon: <List size={14} /> },
      { type: 'numbered_list', label: 'Lista Numerada', icon: <ListOrdered size={14} /> },
      { type: 'toggle', label: 'Lista de Alternância (Toggle)', icon: <ChevronRight size={14} /> }
    ]
  },
  {
    category: 'Mídia & Avançado',
    items: [
      { type: 'callout', label: 'Destaque (Callout)', icon: <AlertCircle size={14} /> },
      { type: 'quote', label: 'Citação', icon: <Quote size={14} /> },
      { type: 'code', label: 'Bloco de Código', icon: <Code size={14} /> },
      { type: 'divider', label: 'Divisor', icon: <Minus size={14} /> },
      { type: 'image', label: 'Imagem', icon: <ImageIcon size={14} /> }
    ]
  }
];

export function BlockEditor({ pageId, onWordCountChange }: BlockEditorProps) {
  // Optimized Shallow Zustand Selectors
  const blocksMap = useNotionStore((s) => s.blocks);
  const addBlock = useNotionStore((s) => s.addBlock);
  const updateBlock = useNotionStore((s) => s.updateBlock);
  const deleteBlock = useNotionStore((s) => s.deleteBlock);

  const pageBlocks = blocksMap[pageId] || [];

  const [activeSlashIndex, setActiveSlashIndex] = useState<number | null>(null);
  const [slashFilter, setSlashFilter] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string>('');

  // Bubble Floating Toolbar State
  const [bubblePosition, setBubblePosition] = useState<{ top: number; left: number } | null>(null);

  // Calculate word count
  useEffect(() => {
    const totalWords = pageBlocks
      .map((b) => b.content?.text || '')
      .join(' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    if (onWordCountChange) onWordCountChange(totalWords);
  }, [pageBlocks, onWordCountChange]);

  // Handle text selection for Bubble Floating Menu
  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && selection.toString().trim()) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setBubblePosition({
          top: rect.top - 45,
          left: rect.left + rect.width / 2 - 100
        });
      } else {
        setBubblePosition(null);
      }
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, []);

  const handleTextChange = (blockId: string, text: string) => {
    setSaveStatus('saving');
    const sanitized = sanitizeContent(text);

    if (text.startsWith('/')) {
      setActiveSlashIndex(pageBlocks.findIndex((b) => b.id === blockId));
      setSlashFilter(text.slice(1).toLowerCase());
    } else {
      setActiveSlashIndex(null);
    }

    updateBlock(blockId, { content: { ...pageBlocks.find((b) => b.id === blockId)?.content, text: sanitized } });

    setTimeout(() => {
      setSaveStatus('saved');
      setLastSavedTime(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    }, 800);
  };

  const handleSelectBlockType = (blockId: string, type: BlockType) => {
    updateBlock(blockId, { type, content: { text: '' } });
    setActiveSlashIndex(null);
  };

  return (
    <div className="space-y-2 py-4 relative">
      {/* Auto-save Status Indicator */}
      <div className="flex items-center justify-end text-[11px] text-notion-muted space-x-1 pb-1">
        {saveStatus === 'saving' ? (
          <span className="text-amber-500 font-semibold flex items-center gap-1 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Salvando...
          </span>
        ) : (
          <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
            <Check size={12} /> Salvo {lastSavedTime ? `às ${lastSavedTime}` : ''}
          </span>
        )}
      </div>

      {/* Floating Bubble Formatting Toolbar */}
      {bubblePosition && (
        <div
          className="fixed z-40 bg-zinc-900 text-white rounded-lg shadow-popover p-1 flex items-center gap-1 border border-zinc-700 animate-in fade-in duration-100"
          style={{ top: `${Math.max(10, bubblePosition.top)}px`, left: `${Math.max(10, bubblePosition.left)}px` }}
        >
          <button className="p-1.5 rounded hover:bg-zinc-800" title="Negrito">
            <Bold size={13} />
          </button>
          <button className="p-1.5 rounded hover:bg-zinc-800" title="Itálico">
            <Italic size={13} />
          </button>
          <button className="p-1.5 rounded hover:bg-zinc-800" title="Link">
            <LinkIcon size={13} />
          </button>
        </div>
      )}

      {/* Blocks Listing */}
      {pageBlocks.map((block, index) => (
        <div key={block.id} className="relative group flex items-start gap-1">
          {/* Drag Handle & Plus Menu */}
          <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 pt-1 text-notion-muted transition-opacity select-none">
            <button
              onClick={() => addBlock(pageId, { type: 'paragraph', position: index + 1 })}
              className="p-0.5 rounded hover:bg-notion-hover dark:hover:bg-zinc-800"
              title="Adicionar bloco"
            >
              <Plus size={14} />
            </button>
            <span className="cursor-grab active:cursor-grabbing p-0.5 hover:bg-notion-hover dark:hover:bg-zinc-800 rounded">
              <GripVertical size={14} />
            </span>
          </div>

          {/* Block Content Renderer */}
          <div className="flex-1">
            <BlockRenderer
              block={block}
              onChangeText={(text) => handleTextChange(block.id, text)}
              onToggleCheck={() =>
                updateBlock(block.id, {
                  content: { ...block.content, checked: !block.content.checked }
                })
              }
              onToggleOpen={() =>
                updateBlock(block.id, {
                  content: { ...block.content, isOpen: !block.content.isOpen }
                })
              }
              onDelete={() => {
                deleteBlock(pageId, block.id);
                toast.success('Bloco removido!');
              }}
            />

            {/* Categorized Slash Command Menu */}
            {activeSlashIndex === index && (
              <div className="absolute z-30 top-full left-6 mt-1 w-64 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl shadow-popover p-1.5 space-y-2 max-h-64 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
                {CATEGORIZED_BLOCKS.map((cat) => {
                  const items = cat.items.filter((opt) => opt.label.toLowerCase().includes(slashFilter));
                  if (items.length === 0) return null;
                  return (
                    <div key={cat.category}>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-notion-muted px-2 py-0.5">
                        {cat.category}
                      </div>
                      {items.map((opt) => (
                        <button
                          key={opt.type}
                          onClick={() => handleSelectBlockType(block.id, opt.type as BlockType)}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs hover:bg-notion-hover dark:hover:bg-zinc-800 text-left transition-colors"
                        >
                          <span className="text-notion-muted">{opt.icon}</span>
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ))}

      {/* Add New Block Button */}
      <button
        onClick={() => addBlock(pageId, { type: 'paragraph' })}
        className="flex items-center gap-2 text-xs text-notion-muted hover:text-notion-text dark:hover:text-notion-textDark py-2 px-6 rounded-lg hover:bg-notion-hover dark:hover:bg-zinc-900 transition-colors w-full text-left font-medium"
      >
        <Plus size={14} /> Clique ou digite &apos;/&apos; para comandos...
      </button>
    </div>
  );
}

// Individual Block Renderer Component
interface BlockRendererProps {
  block: Block;
  onChangeText: (text: string) => void;
  onToggleCheck: () => void;
  onToggleOpen: () => void;
  onDelete: () => void;
}

function BlockRenderer({ block, onChangeText, onToggleCheck, onToggleOpen, onDelete }: BlockRendererProps) {
  const text = block.content?.text || '';

  switch (block.type) {
    case 'h1':
      return (
        <input
          type="text"
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Título 1..."
          className="w-full text-2xl font-extrabold bg-transparent outline-none py-1 text-notion-text dark:text-notion-textDark"
        />
      );

    case 'h2':
      return (
        <input
          type="text"
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Título 2..."
          className="w-full text-xl font-bold bg-transparent outline-none py-1 text-notion-text dark:text-notion-textDark"
        />
      );

    case 'h3':
      return (
        <input
          type="text"
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Título 3..."
          className="w-full text-lg font-semibold bg-transparent outline-none py-1 text-notion-text dark:text-notion-textDark"
        />
      );

    case 'to_do':
      return (
        <div className="flex items-center gap-2 py-1">
          <input
            type="checkbox"
            checked={!!block.content?.checked}
            onChange={onToggleCheck}
            className="w-4 h-4 rounded border-notion-border accent-notion-accent cursor-pointer"
          />
          <input
            type="text"
            value={text}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder="Tarefa a fazer..."
            className={`w-full bg-transparent outline-none text-sm ${
              block.content?.checked ? 'line-through text-notion-muted' : ''
            }`}
          />
        </div>
      );

    case 'bulleted_list':
      return (
        <div className="flex items-start gap-2 py-0.5">
          <span className="text-notion-muted font-bold text-base leading-none select-none pt-1">•</span>
          <input
            type="text"
            value={text}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder="Item de lista..."
            className="w-full bg-transparent outline-none text-sm"
          />
        </div>
      );

    case 'toggle':
      return (
        <div className="py-0.5">
          <div className="flex items-center gap-1.5">
            <button onClick={onToggleOpen} className="p-0.5 hover:bg-black/5 dark:hover:bg-white/10 rounded">
              {block.content?.isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
            <input
              type="text"
              value={text}
              onChange={(e) => onChangeText(e.target.value)}
              placeholder="Alternância..."
              className="w-full bg-transparent outline-none font-medium text-sm"
            />
          </div>
          {block.content?.isOpen && (
            <div className="pl-6 pt-1 text-xs text-notion-muted border-l border-notion-border dark:border-zinc-800 ml-2">
              (Conteúdo filho da alternância)
            </div>
          )}
        </div>
      );

    case 'callout':
      return (
        <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-xl flex items-start gap-2.5 my-1">
          <span className="text-amber-600 dark:text-amber-400 font-bold select-none text-base">💡</span>
          <input
            type="text"
            value={text}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder="Texto em destaque..."
            className="w-full bg-transparent outline-none text-sm text-amber-900 dark:text-amber-200 font-medium"
          />
        </div>
      );

    case 'quote':
      return (
        <div className="pl-3 border-l-4 border-notion-text dark:border-white py-1 my-1">
          <input
            type="text"
            value={text}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder="Citação..."
            className="w-full bg-transparent outline-none italic text-sm text-notion-muted"
          />
        </div>
      );

    case 'code':
      return (
        <div className="p-3 bg-zinc-900 text-zinc-100 font-mono text-xs rounded-xl my-1 space-y-1">
          <div className="text-[10px] text-zinc-400 uppercase font-sans flex justify-between">
            <span>Código</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(text);
                toast.success('Código copiado!');
              }}
              className="hover:text-emerald-400 flex items-center gap-1"
            >
              <Copy size={12} /> Copiar
            </button>
          </div>
          <textarea
            value={text}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder="// Digite seu código aqui..."
            className="w-full bg-transparent outline-none resize-none font-mono text-xs text-emerald-400"
            rows={3}
          />
        </div>
      );

    case 'divider':
      return <hr className="my-3 border-notion-border dark:border-zinc-800" />;

    case 'paragraph':
    default:
      return (
        <input
          type="text"
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Digite algo ou '/' para comandos..."
          className="w-full bg-transparent outline-none text-sm py-0.5 text-notion-text dark:text-notion-textDark"
        />
      );
  }
}
