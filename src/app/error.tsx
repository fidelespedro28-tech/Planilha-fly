'use client';

import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-20 flex flex-col items-center justify-center space-y-4 text-center">
      <div className="p-4 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
        <AlertCircle size={32} />
      </div>
      <h2 className="text-xl font-bold">Ocorreu um erro ao carregar esta página</h2>
      <p className="text-xs text-notion-muted max-w-sm">
        {error?.message || 'Tente recarregar para restaurar o estado.'}
      </p>
      <button
        onClick={() => reset()}
        className="px-4 py-2 rounded-lg bg-notion-text text-white dark:bg-white dark:text-black font-bold text-xs flex items-center gap-1.5 shadow-xs"
      >
        <RotateCcw size={14} /> Tentar Novamente
      </button>
    </div>
  );
}
