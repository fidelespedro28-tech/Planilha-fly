'use client';

import React, { useState } from 'react';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { RowActions } from '@/components/ui/RowActions';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { financeRowSchema } from '@/lib/validators';
import { rateLimit } from '@/lib/rateLimit';
import { logger } from '@/lib/logger';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  Filter,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Tag,
  Eye,
  CheckCircle2,
  X,
  Edit3,
  ShieldCheck,
  Check
} from 'lucide-react';
import { DatabaseRow } from '@/types';

interface DatabaseViewProps {
  title?: string;
  isFinance?: boolean;
}

export function DatabaseView({ title = 'Tabela de Dados', isFinance = true }: DatabaseViewProps) {
  // Optimized Shallow Selectors
  const rows = useNotionStore((s) => s.financeRows);
  const addFinanceRow = useNotionStore((s) => s.addFinanceRow);
  const updateFinanceRow = useNotionStore((s) => s.updateFinanceRow);
  const deleteFinanceRow = useNotionStore((s) => s.deleteFinanceRow);
  const openEyeModal = useNotionStore((s) => s.openEyeModal);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'Todos' | 'Entrada' | 'Saida'>('Todos');
  const [editingRow, setEditingRow] = useState<DatabaseRow | null>(null);
  const [deletingRowId, setDeletingRowId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // New Row Form Inputs
  const [newDesc, setNewDesc] = useState('');
  const [newValor, setNewValor] = useState('');
  const [newTipo, setNewTipo] = useState<'Entrada' | 'Saida'>('Entrada');
  const [newCat, setNewCat] = useState('Servicos');

  // Filtered rows
  const filteredRows = rows.filter((r) => {
    const desc = (r.properties.Descricao || '').toLowerCase();
    const tipo = r.properties.Tipo;
    const matchesSearch = desc.includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'Todos' || tipo === filterType;
    return matchesSearch && matchesType;
  });

  // Calculate Metrics
  const totalEntradas = rows
    .filter((r) => r.properties.Tipo === 'Entrada')
    .reduce((acc, r) => acc + (Number(r.properties['Valor (R$)']) || 0), 0);

  const totalSaidas = rows
    .filter((r) => r.properties.Tipo === 'Saida')
    .reduce((acc, r) => acc + (Number(r.properties['Valor (R$)']) || 0), 0);

  const saldoLiquido = totalEntradas - totalSaidas;

  const handleAddRow = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!rateLimit('add_finance_row', 10, 60000)) {
      logger.cheatAttempt('Flood de lançamentos bloqueado por Rate Limiting!');
      return;
    }

    const valorNum = parseFloat(newValor);

    // Zod Validation (Anti-Cheat)
    const valResult = financeRowSchema.safeParse({
      tipo: newTipo,
      valor: valorNum,
      categoria: newCat,
      data: new Date().toISOString().split('T')[0],
      status: 'Pago',
      cliente: 'Cliente Direto'
    });

    if (!valResult.success) {
      logger.cheatAttempt(valResult.error.errors[0].message);
      return;
    }

    setIsSaving(true);
    try {
      await addFinanceRow({
        properties: {
          Descricao: newDesc.trim() || 'Novo Lançamento',
          Tipo: newTipo,
          'Valor (R$)': valorNum,
          Categoria: newCat,
          Data: new Date().toISOString().split('T')[0],
          Status: 'Pago',
          Cliente: 'Cliente Direto',
          Comprovante: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop'
        }
      });

      setNewDesc('');
      setNewValor('');
      toast.success('Lançamento registrado com segurança!');
    } catch (err) {
      logger.error('Erro ao salvar lançamento:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDuplicate = async (row: DatabaseRow) => {
    await addFinanceRow({
      properties: {
        ...row.properties,
        Descricao: `${row.properties.Descricao} (Cópia)`
      }
    });
    toast.success('Lançamento duplicado!');
  };

  const handleConfirmDelete = async () => {
    if (!deletingRowId) return;
    await deleteFinanceRow(deletingRowId);
    setDeletingRowId(null);
    toast.success('Lançamento excluído!');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow) return;

    const valorNum = parseFloat(editingRow.properties['Valor (R$)']);
    const valResult = financeRowSchema.safeParse({
      tipo: editingRow.properties.Tipo,
      valor: valorNum,
      categoria: editingRow.properties.Categoria || 'Geral',
      data: editingRow.properties.Data || new Date().toISOString().split('T')[0],
      status: editingRow.properties.Status || 'Pago'
    });

    if (!valResult.success) {
      logger.cheatAttempt(valResult.error.errors[0].message);
      return;
    }

    setIsSaving(true);
    try {
      await updateFinanceRow(editingRow.id, { properties: editingRow.properties });
      setEditingRow(null);
      toast.success('Lançamento atualizado!');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Financial Summary Cards */}
      {isFinance && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 rounded-xl space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center justify-between">
              <span>Total Entradas</span>
              <TrendingUp size={14} />
            </div>
            <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
              R$ {totalEntradas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 rounded-xl space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center justify-between">
              <span>Total Saídas</span>
              <TrendingDown size={14} />
            </div>
            <div className="text-xl font-extrabold text-rose-700 dark:text-rose-300">
              R$ {totalSaidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 rounded-xl space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center justify-between">
              <span>Saldo Líquido</span>
              <ShieldCheck size={14} />
            </div>
            <div
              className={`text-xl font-extrabold ${
                saldoLiquido >= 0 ? 'text-blue-700 dark:text-blue-300' : 'text-rose-600'
              }`}
            >
              R$ {saldoLiquido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      )}

      {/* Action Bar & Quick Form */}
      <form
        onSubmit={handleAddRow}
        className="p-3 bg-zinc-50 dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl space-y-2"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-notion-text dark:text-notion-textDark flex items-center gap-1.5">
            <Plus size={14} className="text-emerald-500" /> Novo Lançamento Rápido
          </span>
          <span className="text-[10px] text-notion-muted flex items-center gap-1">
            <ShieldCheck size={12} className="text-emerald-500" /> Validado com Anti-Cheat
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Descrição do lançamento..."
            className="px-3 py-2 bg-white dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-medium min-h-[44px]"
            required
          />

          <input
            type="number"
            step="0.01"
            min="0.01"
            value={newValor}
            onChange={(e) => setNewValor(e.target.value)}
            placeholder="Valor R$ (ex: 150.00)"
            className="px-3 py-2 bg-white dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-medium min-h-[44px]"
            required
          />

          <select
            value={newTipo}
            onChange={(e) => setNewTipo(e.target.value as any)}
            className="px-3 py-2 bg-white dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
          >
            <option value="Entrada">📥 Entrada (+)</option>
            <option value="Saida">📤 Saída (-)</option>
          </select>

          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1 min-h-[44px] disabled:opacity-50"
          >
            <Plus size={16} /> Registar
          </button>
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg text-xs">
          {(['Todos', 'Entrada', 'Saida'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded font-medium transition-colors min-h-[36px] ${
                filterType === t ? 'bg-white dark:bg-zinc-900 shadow-xs text-notion-text dark:text-white font-bold' : 'text-notion-muted'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-3 text-notion-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por descrição..."
            className="w-full sm:w-56 pl-8 pr-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none min-h-[44px]"
          />
        </div>
      </div>

      {/* DESKTOP TABLE VIEW (>=768px) */}
      <div className="hidden md:block overflow-x-auto border border-notion-border dark:border-zinc-800 rounded-xl shadow-notion">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-100 dark:bg-zinc-800/80 text-notion-muted border-b border-notion-border dark:border-zinc-700 font-semibold uppercase tracking-wider">
            <tr>
              <th className="p-3">Descrição</th>
              <th className="p-3">Tipo</th>
              <th className="p-3">Valor (R$)</th>
              <th className="p-3">Categoria</th>
              <th className="p-3">Data</th>
              <th className="p-3 text-right">Ações (Olho 👁️)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-notion-border dark:divide-zinc-800 bg-white dark:bg-zinc-900">
            {filteredRows.map((row) => {
              const p = row.properties;
              const isEntrada = p.Tipo === 'Entrada';
              const valor = Number(p['Valor (R$)']) || 0;

              return (
                <tr
                  key={row.id}
                  className="hover:bg-notion-hover dark:hover:bg-zinc-800/50 transition-colors group"
                >
                  <td className="p-3 font-semibold text-notion-text dark:text-notion-textDark flex items-center gap-2">
                    <button
                      onClick={() => openEyeModal(p)}
                      className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-amber-500"
                      title="Ver Comprovante (Olho 👁️)"
                    >
                      <Eye size={15} />
                    </button>
                    <span>{p.Descricao || 'Sem Descrição'}</span>
                  </td>

                  <td className="p-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        isEntrada
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {p.Tipo}
                    </span>
                  </td>

                  <td
                    className={`p-3 font-mono font-extrabold ${
                      isEntrada ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    R$ {valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>

                  <td className="p-3 text-notion-muted">{p.Categoria || 'Geral'}</td>
                  <td className="p-3 text-notion-muted font-mono">{p.Data || '-'}</td>

                  <td className="p-3 text-right">
                    <RowActions
                      onEyePeek={() => openEyeModal(p)}
                      onEdit={() => setEditingRow(row)}
                      onDuplicate={() => handleDuplicate(row)}
                      onDelete={() => setDeletingRowId(row.id)}
                      deleteTitle="Excluir este lançamento?"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MOBILE RESPONSIVE CARDS VIEW (<768px) */}
      <div className="md:hidden space-y-3">
        {filteredRows.map((row) => {
          const p = row.properties;
          const isEntrada = p.Tipo === 'Entrada';
          const valor = Number(p['Valor (R$)']) || 0;

          return (
            <div
              key={row.id}
              className="p-3.5 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl shadow-xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEyeModal(p)}
                    className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center gap-1 min-h-[44px] min-w-[44px]"
                  >
                    <Eye size={16} /> 👁️
                  </button>
                  <div>
                    <h4 className="font-bold text-xs text-notion-text dark:text-notion-textDark">{p.Descricao}</h4>
                    <span className="text-[10px] text-notion-muted">{p.Categoria || 'Geral'} • {p.Data}</span>
                  </div>
                </div>

                <span
                  className={`font-mono font-extrabold text-sm ${
                    isEntrada ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {isEntrada ? '+' : '-'} R$ {valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="pt-2 border-t border-notion-border dark:border-zinc-800 flex items-center justify-between">
                <span
                  className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    isEntrada
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                  }`}
                >
                  {p.Tipo}
                </span>

                <RowActions
                  onEyePeek={() => openEyeModal(p)}
                  onEdit={() => setEditingRow(row)}
                  onDuplicate={() => handleDuplicate(row)}
                  onDelete={() => setDeletingRowId(row.id)}
                  deleteTitle="Excluir este lançamento?"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* EDIT ROW MODAL */}
      {editingRow && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-[95vw] sm:max-w-md rounded-xl shadow-modal overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="p-3 border-b border-notion-border dark:border-zinc-800 flex items-center justify-between bg-emerald-50 dark:bg-emerald-950/30">
              <div className="font-bold text-xs flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                <Edit3 size={14} /> Editar Lançamento Financeiro
              </div>
              <button onClick={() => setEditingRow(null)} className="p-1.5 text-notion-muted hover:text-black min-h-[44px] min-w-[44px]">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-4 space-y-3 text-xs">
              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Descrição</label>
                <input
                  type="text"
                  value={editingRow.properties.Descricao || ''}
                  onChange={(e) =>
                    setEditingRow({
                      ...editingRow,
                      properties: { ...editingRow.properties, Descricao: e.target.value }
                    })
                  }
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                  required
                />
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={editingRow.properties['Valor (R$)'] || ''}
                  onChange={(e) =>
                    setEditingRow({
                      ...editingRow,
                      properties: { ...editingRow.properties, 'Valor (R$)': parseFloat(e.target.value) || 0 }
                    })
                  }
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                  required
                />
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Tipo</label>
                <select
                  value={editingRow.properties.Tipo || 'Entrada'}
                  onChange={(e) =>
                    setEditingRow({
                      ...editingRow,
                      properties: { ...editingRow.properties, Tipo: e.target.value }
                    })
                  }
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                >
                  <option value="Entrada">📥 Entrada (+)</option>
                  <option value="Saida">📤 Saída (-)</option>
                </select>
              </div>

              <div className="pt-2 border-t border-notion-border flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingRow(null)}
                  className="px-4 py-2 rounded-lg border border-notion-border text-xs min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center gap-1 min-h-[44px]"
                >
                  <Check size={14} /> Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!deletingRowId}
        title="Excluir este lançamento?"
        description="O lançamento financeiro será apagado permanentemente do sistema."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingRowId(null)}
      />
    </div>
  );
}
