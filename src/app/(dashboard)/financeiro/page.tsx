'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { TableSkeleton } from '@/components/ui/skeletons';
import { DollarSign, Eye } from 'lucide-react';

const DatabaseView = dynamic(() => import('@/components/database/DatabaseView').then((m) => m.DatabaseView), {
  ssr: false,
  loading: () => <TableSkeleton />
});

export default function FinanceiroPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 bg-zinc-900 text-white dark:bg-zinc-800 rounded-xl flex items-center justify-between shadow-notion border border-zinc-800">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <DollarSign size={20} className="text-emerald-400" /> Controle Financeiro e Faturamento
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Visualize balanços, entradas e saídas. Clique no ícone de olho <Eye size={12} className="inline text-amber-400" /> para ver detalhes sem sair da tela.
          </p>
        </div>
      </div>

      {/* Main Database Table */}
      <DatabaseView title="Lançamentos Financeiros" isFinance={true} />
    </div>
  );
}
