'use client';

import React from 'react';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { Eye, X, FileText, CheckCircle2, Clock, Calendar, Tag, ExternalLink } from 'lucide-react';

export function EyeDetailModal() {
  const { isEyeModalOpen, selectedEyeData, closeEyeModal } = useNotionStore();

  if (!isEyeModalOpen || !selectedEyeData) return null;

  const { Descricao, Tipo, Valor, Categoria, Data, Status, Comprovante, Cliente } = selectedEyeData;

  const isEntrada = Tipo === 'Entrada' || Tipo === 'entrada';
  const isPago = Status === 'Pago' || Status === 'pago';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-[95vw] sm:max-w-lg rounded-xl shadow-modal overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Header Banner */}
        <div className="p-3.5 bg-zinc-900 text-white dark:bg-zinc-800 flex items-center justify-between border-b border-zinc-800">
          <div className="flex items-center gap-2 font-bold text-xs">
            <Eye size={18} className="text-amber-400" /> Visualização Rápida de Detalhes
          </div>
          <button
            onClick={closeEyeModal}
            className="p-1.5 rounded hover:bg-white/20 text-white transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>

        {/* Details Body */}
        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between border-b border-notion-border dark:border-zinc-800 pb-3">
            <div>
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  isEntrada
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                }`}
              >
                {Tipo || 'Lançamento'}
              </span>
              <h2 className="text-lg font-bold text-notion-text dark:text-notion-textDark mt-1">
                {Descricao || 'Sem Descrição'}
              </h2>
            </div>
            <div
              className={`text-xl font-extrabold ${
                isEntrada ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {isEntrada ? '+' : '-'} R$ {Number(Valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Key Attributes */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg flex items-center gap-2">
              <Calendar size={14} className="text-blue-500" />
              <div>
                <div className="text-[10px] text-notion-muted">Data</div>
                <div className="font-semibold">{Data || 'Não informada'}</div>
              </div>
            </div>

            <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg flex items-center gap-2">
              <Tag size={14} className="text-purple-500" />
              <div>
                <div className="text-[10px] text-notion-muted">Categoria</div>
                <div className="font-semibold">{Categoria || 'Outros'}</div>
              </div>
            </div>

            <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg flex items-center gap-2">
              {isPago ? (
                <CheckCircle2 size={14} className="text-emerald-500" />
              ) : (
                <Clock size={14} className="text-amber-500" />
              )}
              <div>
                <div className="text-[10px] text-notion-muted">Status</div>
                <div className="font-semibold">{Status || 'Pendente'}</div>
              </div>
            </div>

            <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg flex items-center gap-2">
              <FileText size={14} className="text-indigo-500" />
              <div>
                <div className="text-[10px] text-notion-muted">Cliente ou Origem</div>
                <div className="font-semibold">{Cliente || 'Interno'}</div>
              </div>
            </div>
          </div>

          {/* Attachment Preview (Comprovante / Anexo) */}
          {Comprovante && (
            <div className="border-t border-notion-border dark:border-zinc-800 pt-3">
              <div className="text-xs font-bold text-notion-muted mb-2 flex items-center justify-between">
                <span>Anexo ou Comprovante</span>
                <a
                  href={Comprovante}
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 text-[11px]"
                >
                  Abrir Original <ExternalLink size={12} />
                </a>
              </div>
              <div className="h-40 rounded-lg overflow-hidden border border-notion-border dark:border-zinc-700 bg-black/5 flex items-center justify-center">
                <img
                  src={Comprovante}
                  alt="Anexo"
                  className="h-full w-full object-cover hover:scale-105 transition-transform duration-200"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border-t border-notion-border dark:border-zinc-800 flex justify-end">
          <button
            onClick={closeEyeModal}
            className="px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-extrabold text-xs hover:opacity-90 transition-opacity min-h-[44px]"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
