'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { TableSkeleton } from '@/components/ui/skeletons';
import { DollarSign, TrendingUp } from 'lucide-react';

const DatabaseView = dynamic(() => import('@/components/database/DatabaseView').then((m) => m.DatabaseView), {
  ssr: false,
  loading: () => <TableSkeleton />
});

export default function FinanceiroPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl text-white flex items-center justify-between shadow-notion">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <DollarSign size={22} /> Controle Financeiro & Faturamento (Crazy Style)
          </h1>
          <p className="text-xs opacity-90 mt-0.5">
            Clique no ícone de olho 👁️ em qualquer lançamento para ver o comprovante e detalhes em 1 clique sem sair da tela.
          </p>
        </div>
      </div>

      {/* Main Database Table */}
      <DatabaseView title="Lançamentos Financeiros" isFinance={true} />
    </div>
  );
}
