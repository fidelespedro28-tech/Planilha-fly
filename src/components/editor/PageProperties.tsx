'use client';

import React from 'react';
import { Tag, Calendar, AlertCircle, CheckSquare, Clock, ShieldAlert } from 'lucide-react';

interface PagePropertiesProps {
  properties: Record<string, any>;
  onUpdateProperty: (key: string, value: any) => void;
  blocksCount?: number;
  completedTasksCount?: number;
  totalTasksCount?: number;
}

export function PageProperties({
  properties = {},
  onUpdateProperty,
  completedTasksCount = 0,
  totalTasksCount = 0
}: PagePropertiesProps) {
  const status = properties.status || 'em_andamento';
  const category = properties.category || 'trabalho';
  const priority = properties.priority || 'media';
  const tags: string[] = properties.tags || ['geral'];
  const dueDate = properties.due_date || '';
  const wordCount = properties.word_count || 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const taskProgress = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  return (
    <div className="py-3 border-y border-notion-border dark:border-zinc-800 space-y-2 text-xs">
      {/* Property Pills Row */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Status */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase text-notion-muted">Status:</span>
          <select
            value={status}
            onChange={(e) => onUpdateProperty('status', e.target.value)}
            className="px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 font-semibold outline-none border border-transparent focus:border-notion-accent cursor-pointer"
          >
            <option value="rascunho">📝 Rascunho</option>
            <option value="em_andamento">⏳ Em Andamento</option>
            <option value="concluido">✅ Concluído</option>
            <option value="arquivado">📦 Arquivado</option>
            <option value="ideia">💡 Ideia</option>
          </select>
        </div>

        {/* Categoria */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase text-notion-muted">Categoria:</span>
          <select
            value={category}
            onChange={(e) => onUpdateProperty('category', e.target.value)}
            className="px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 font-semibold outline-none border border-transparent focus:border-notion-accent cursor-pointer"
          >
            <option value="trabalho">💼 Trabalho</option>
            <option value="pessoal">👤 Pessoal</option>
            <option value="estudo">📚 Estudo</option>
            <option value="reuniao">🤝 Reunião</option>
            <option value="financeiro">💵 Financeiro</option>
          </select>
        </div>

        {/* Prioridade */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase text-notion-muted">Prioridade:</span>
          <select
            value={priority}
            onChange={(e) => onUpdateProperty('priority', e.target.value)}
            className={`px-2 py-1 rounded-md font-bold outline-none border border-transparent cursor-pointer ${
              priority === 'urgente'
                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                : priority === 'alta'
                ? 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300'
                : 'bg-zinc-100 dark:bg-zinc-800'
            }`}
          >
            <option value="baixa">⚪ Baixa</option>
            <option value="media">🟡 Média</option>
            <option value="alta">🟠 Alta</option>
            <option value="urgente">🔴 Urgente</option>
          </select>
        </div>

        {/* Data Vencimento */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase text-notion-muted flex items-center gap-1">
            <Calendar size={11} /> Data:
          </span>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => onUpdateProperty('due_date', e.target.value)}
            className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 outline-none border border-transparent focus:border-notion-accent"
          />
        </div>

        {/* Tempo Leitura */}
        <div className="flex items-center gap-1 text-[11px] text-notion-muted">
          <Clock size={12} /> {readTime} min de leitura ({wordCount} palavras)
        </div>
      </div>

      {/* Tags Pills */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold uppercase text-notion-muted flex items-center gap-1">
          <Tag size={11} /> Tags:
        </span>
        <div className="flex flex-wrap gap-1">
          {tags.map((t) => (
            <span
              key={t}
              className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 text-[10px] font-medium border border-blue-200 dark:border-blue-900"
            >
              #{t}
            </span>
          ))}
        </div>
      </div>

      {/* Task Completion Progress Bar */}
      {totalTasksCount > 0 && (
        <div className="pt-1 flex items-center gap-3">
          <span className="text-[11px] font-bold text-notion-muted flex items-center gap-1">
            <CheckSquare size={12} className="text-emerald-500" /> Progresso de Tarefas: {completedTasksCount}/{totalTasksCount} ({taskProgress}%)
          </span>
          <div className="flex-1 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${taskProgress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
