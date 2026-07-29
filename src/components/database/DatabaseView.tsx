'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { databaseEngine } from '@/lib/database/DatabaseEngine';
import { RowActions } from '@/components/ui/RowActions';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { TableSkeleton } from '@/components/ui/skeletons';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  Eye,
  X,
  Edit3,
  ShieldCheck,
  Check,
  LayoutGrid,
  List as ListIcon,
  Kanban,
  Calendar,
  Grid,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  ArrowUpDown,
  FileText
} from 'lucide-react';
import { DatabaseRow } from '@/types';

interface DatabaseViewProps {
  title?: string;
  isFinance?: boolean;
}

type ViewMode = 'table' | 'board' | 'calendar' | 'gallery' | 'list';

export function DatabaseView({ title = 'Tabela de Dados', isFinance = true }: DatabaseViewProps) {
  // Store Selectors
  const rows = useNotionStore((s) => s.financeRows);
  const addFinanceRow = useNotionStore((s) => s.addFinanceRow);
  const updateFinanceRow = useNotionStore((s) => s.updateFinanceRow);
  const deleteFinanceRow = useNotionStore((s) => s.deleteFinanceRow);
  const openEyeModal = useNotionStore((s) => s.openEyeModal);

  // States
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'Todos' | 'Entrada' | 'Saida'>('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 50;

  // Row Editing Sheet State (Side Drawer)
  const [detailRow, setDetailRow] = useState<DatabaseRow | null>(null);
  const [deletingRowId, setDeletingRowId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editingCellId, setEditingCellId] = useState<string | null>(null);

  // Quick New Row Inputs
  const [newDesc, setNewDesc] = useState('');
  const [newValor, setNewValor] = useState('');
  const [newTipo, setNewTipo] = useState<'Entrada' | 'Saida'>('Entrada');
  const [newCat, setNewCat] = useState('Servicos');

  // Filtered Rows (Memoized for high performance)
  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      const desc = (r.properties.Descricao || '').toLowerCase();
      const tipo = r.properties.Tipo;
      const matchesSearch = desc.includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'Todos' || tipo === filterType;
      return matchesSearch && matchesType;
    });
  }, [rows, searchTerm, filterType]);

  // Pagination Slice
  const totalPages = Math.ceil(filteredRows.length / rowsPerPage) || 1;
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  // Financial Metrics (Memoized)
  const metrics = useMemo(() => {
    const entradas = rows
      .filter((r) => r.properties.Tipo === 'Entrada')
      .reduce((acc, r) => acc + (Number(r.properties['Valor (R$)']) || 0), 0);

    const saidas = rows
      .filter((r) => r.properties.Tipo === 'Saida')
      .reduce((acc, r) => acc + (Number(r.properties['Valor (R$)']) || 0), 0);

    return {
      entradas,
      saidas,
      saldo: entradas - saidas,
      count: rows.length
    };
  }, [rows]);

  // Add New Row
  const handleAddRow = async (e: React.FormEvent) => {
    e.preventDefault();
    const valorNum = parseFloat(newValor);
    if (isNaN(valorNum) || valorNum <= 0) {
      toast.error('Informe um valor numérico válido positivo');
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
      toast.success('Lançamento registrado!');
    } catch (err: any) {
      console.error('[DatabaseEngine] Erro ao criar registro:', err);
      toast.error('Erro ao registrar lançamento.');
    } finally {
      setIsSaving(false);
    }
  };

  // Duplicate Row
  const handleDuplicate = async (row: DatabaseRow) => {
    await addFinanceRow({
      properties: {
        ...row.properties,
        Descricao: `${row.properties.Descricao} (Cópia)`
      }
    });
    toast.success('Lançamento duplicado!');
  };

  // Delete Row
  const handleConfirmDelete = async () => {
    if (!deletingRowId) return;
    await deleteFinanceRow(deletingRowId);
    setDeletingRowId(null);
    if (detailRow?.id === deletingRowId) setDetailRow(null);
    toast.success('Lançamento excluído!');
  };

  // Save Side Sheet Edits
  const handleSaveSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailRow) return;

    setIsSaving(true);
    try {
      await updateFinanceRow(detailRow.id, { properties: detailRow.properties });
      setDetailRow(null);
      toast.success('Lançamento atualizado!');
    } catch (err) {
      toast.error('Erro ao atualizar lançamento.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Financial Summary Cards */}
      {isFinance && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 bg-white dark:bg-zinc-900 border border-emerald-200 dark:border-emerald-900/40 rounded-xl space-y-1 shadow-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center justify-between">
              <span>Total Entradas</span>
              <TrendingUp size={14} />
            </div>
            <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300 font-mono">
              R$ {metrics.entradas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="p-3.5 bg-white dark:bg-zinc-900 border border-rose-200 dark:border-rose-900/40 rounded-xl space-y-1 shadow-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center justify-between">
              <span>Total Saídas</span>
              <TrendingDown size={14} />
            </div>
            <div className="text-xl font-extrabold text-rose-700 dark:text-rose-300 font-mono">
              R$ {metrics.saidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="p-3.5 bg-white dark:bg-zinc-900 border border-blue-200 dark:border-blue-900/40 rounded-xl space-y-1 shadow-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center justify-between">
              <span>Saldo Líquido</span>
              <ShieldCheck size={14} />
            </div>
            <div
              className={`text-xl font-extrabold font-mono ${
                metrics.saldo >= 0 ? 'text-blue-700 dark:text-blue-300' : 'text-rose-600'
              }`}
            >
              R$ {metrics.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      )}

      {/* Control Toolbar & View Switcher */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-zinc-50 dark:bg-zinc-900/60 p-2.5 rounded-xl border border-notion-border dark:border-zinc-800">
        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'table', label: 'Tabela', icon: ListIcon },
              { id: 'board', label: 'Board', icon: Kanban },
              { id: 'calendar', label: 'Calendário', icon: Calendar },
              { id: 'gallery', label: 'Galeria', icon: Grid },
              { id: 'list', label: 'Lista', icon: FileText }
            ] as const
          ).map((v) => {
            const Icon = v.icon;
            return (
              <button
                key={v.id}
                onClick={() => setViewMode(v.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
                  viewMode === v.id
                    ? 'bg-white dark:bg-zinc-800 shadow-xs text-notion-text dark:text-white border border-notion-border dark:border-zinc-700'
                    : 'text-notion-muted hover:text-black dark:hover:text-white'
                }`}
              >
                <Icon size={14} /> {v.label}
              </button>
            );
          })}
        </div>

        {/* Search & Type Filters */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white dark:bg-zinc-800 p-1 rounded-lg border border-notion-border dark:border-zinc-700 text-xs">
            {(['Todos', 'Entrada', 'Saida'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                  filterType === t ? 'bg-zinc-900 text-white dark:bg-white dark:text-black font-bold' : 'text-notion-muted'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-2.5 text-notion-muted" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar..."
              className="w-36 sm:w-48 pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none min-h-[36px]"
            />
          </div>
        </div>
      </div>

      {/* Quick Add Form */}
      <form
        onSubmit={handleAddRow}
        className="p-3 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl space-y-2 shadow-xs"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-notion-text dark:text-notion-textDark flex items-center gap-1.5">
            <Plus size={14} className="text-emerald-500" /> Novo Lançamento Rápido
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Descrição..."
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-medium min-h-[44px]"
            required
          />

          <input
            type="number"
            step="0.01"
            min="0.01"
            value={newValor}
            onChange={(e) => setNewValor(e.target.value)}
            placeholder="Valor R$"
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-medium min-h-[44px]"
            required
          />

          <select
            value={newTipo}
            onChange={(e) => setNewTipo(e.target.value as any)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
          >
            <option value="Entrada">Entrada (+)</option>
            <option value="Saida">Saída (-)</option>
          </select>

          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1 min-h-[44px] disabled:opacity-50"
          >
            <Plus size={16} /> Registrar
          </button>
        </div>
      </form>

      {/* 1. TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="space-y-2">
          <div className="overflow-x-auto border border-notion-border dark:border-zinc-800 rounded-xl shadow-notion bg-white dark:bg-zinc-900">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-100 dark:bg-zinc-800/80 text-notion-muted border-b border-notion-border dark:border-zinc-700 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="p-3">Descrição</th>
                  <th className="p-3">Tipo</th>
                  <th className="p-3">Valor (R$)</th>
                  <th className="p-3">Categoria</th>
                  <th className="p-3">Data</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-notion-border dark:divide-zinc-800">
                {paginatedRows.map((row) => {
                  const p = row.properties;
                  const isEntrada = p.Tipo === 'Entrada';
                  const valor = Number(p['Valor (R$)']) || 0;

                  return (
                    <tr
                      key={row.id}
                      onClick={() => setDetailRow(row)}
                      className="hover:bg-notion-hover dark:hover:bg-zinc-800/50 transition-colors cursor-pointer group"
                    >
                      <td className="p-3 font-semibold text-notion-text dark:text-notion-textDark flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEyeModal(p);
                          }}
                          className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-amber-500"
                          title="Ver Detalhes"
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

                      <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <RowActions
                          onEyePeek={() => openEyeModal(p)}
                          onEdit={() => setDetailRow(row)}
                          onDuplicate={() => handleDuplicate(row)}
                          onDelete={() => setDeletingRowId(row.id)}
                          deleteTitle="Excluir este lançamento?"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {/* Footer Calculations */}
              <tfoot className="bg-zinc-50 dark:bg-zinc-800/50 font-bold border-t border-notion-border dark:border-zinc-700">
                <tr>
                  <td className="p-3 text-notion-muted">Total ({filteredRows.length} registros)</td>
                  <td className="p-3">
                    <span className="text-[10px] uppercase text-notion-muted">Balanço</span>
                  </td>
                  <td
                    className={`p-3 font-mono font-extrabold ${
                      metrics.saldo >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'
                    }`}
                  >
                    R$ {metrics.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-2 text-xs text-notion-muted">
              <span>
                Página {currentPage} de {totalPages} ({filteredRows.length} itens)
              </span>
              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1 rounded border border-notion-border disabled:opacity-40 min-h-[36px] min-w-[36px] flex items-center justify-center"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1 rounded border border-notion-border disabled:opacity-40 min-h-[36px] min-w-[36px] flex items-center justify-center"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. BOARD VIEW (KANBAN) */}
      {viewMode === 'board' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-x-auto">
          {['Entrada', 'Saida'].map((typeGroup) => {
            const groupRows = filteredRows.filter((r) => r.properties.Tipo === typeGroup);
            const groupTotal = groupRows.reduce(
              (acc, r) => acc + (Number(r.properties['Valor (R$)']) || 0),
              0
            );

            return (
              <div
                key={typeGroup}
                className="bg-zinc-50 dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl p-3 space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-notion-border dark:border-zinc-800">
                  <h3 className="font-bold text-xs flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        typeGroup === 'Entrada' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    {typeGroup}s ({groupRows.length})
                  </h3>
                  <span className="font-mono text-xs font-extrabold text-notion-muted">
                    R$ {groupTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="space-y-2">
                  {groupRows.map((row) => (
                    <div
                      key={row.id}
                      onClick={() => setDetailRow(row)}
                      className="p-3 bg-white dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg shadow-xs space-y-2 hover:border-amber-500 cursor-pointer"
                    >
                      <div className="font-bold text-xs text-notion-text dark:text-notion-textDark">
                        {row.properties.Descricao}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-notion-muted">
                        <span>{row.properties.Categoria || 'Geral'}</span>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          R$ {Number(row.properties['Valor (R$)'] || 0).toLocaleString('pt-BR')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. GALLERY VIEW */}
      {viewMode === 'gallery' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {filteredRows.map((row) => {
            const p = row.properties;
            return (
              <div
                key={row.id}
                onClick={() => setDetailRow(row)}
                className="p-4 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl shadow-xs space-y-2.5 hover:border-amber-500 transition-colors cursor-pointer"
              >
                <div className="text-xs font-bold text-notion-text dark:text-notion-textDark">
                  {p.Descricao}
                </div>
                <div className="text-[11px] text-notion-muted">{p.Categoria || 'Geral'}</div>
                <div className="pt-2 border-t border-notion-border dark:border-zinc-800 font-mono font-extrabold text-sm text-emerald-600 dark:text-emerald-400">
                  R$ {Number(p['Valor (R$)'] || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. LIST VIEW */}
      {viewMode === 'list' && (
        <div className="space-y-1.5">
          {filteredRows.map((row) => (
            <div
              key={row.id}
              onClick={() => setDetailRow(row)}
              className="p-3 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-lg shadow-xs flex items-center justify-between hover:border-amber-500 cursor-pointer text-xs"
            >
              <span className="font-bold">{row.properties.Descricao}</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                R$ {Number(row.properties['Valor (R$)'] || 0).toLocaleString('pt-BR')}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ROW DETAIL SHEET (PAINEL LATERAL DE EDIÇÃO LIMPO) */}
      {detailRow && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
          <div className="bg-white dark:bg-zinc-900 border-l border-notion-border dark:border-zinc-800 w-full max-w-md h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="p-4 border-b border-notion-border dark:border-zinc-800 flex items-center justify-between bg-zinc-900 text-white">
              <div className="font-bold text-xs flex items-center gap-1.5">
                <Edit3 size={16} className="text-amber-400" /> Detalhes do Lançamento
              </div>
              <button
                onClick={() => setDetailRow(null)}
                className="p-1 rounded hover:bg-white/20 text-white min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSheet} className="p-5 flex-1 space-y-4 overflow-y-auto text-xs">
              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Descrição</label>
                <input
                  type="text"
                  value={detailRow.properties.Descricao || ''}
                  onChange={(e) =>
                    setDetailRow({
                      ...detailRow,
                      properties: { ...detailRow.properties, Descricao: e.target.value }
                    })
                  }
                  className="w-full mt-1 p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                  required
                />
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={detailRow.properties['Valor (R$)'] || ''}
                  onChange={(e) =>
                    setDetailRow({
                      ...detailRow,
                      properties: { ...detailRow.properties, 'Valor (R$)': parseFloat(e.target.value) || 0 }
                    })
                  }
                  className="w-full mt-1 p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                  required
                />
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Tipo</label>
                <select
                  value={detailRow.properties.Tipo || 'Entrada'}
                  onChange={(e) =>
                    setDetailRow({
                      ...detailRow,
                      properties: { ...detailRow.properties, Tipo: e.target.value }
                    })
                  }
                  className="w-full mt-1 p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                >
                  <option value="Entrada">Entrada (+)</option>
                  <option value="Saida">Saída (-)</option>
                </select>
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Categoria</label>
                <input
                  type="text"
                  value={detailRow.properties.Categoria || ''}
                  onChange={(e) =>
                    setDetailRow({
                      ...detailRow,
                      properties: { ...detailRow.properties, Categoria: e.target.value }
                    })
                  }
                  className="w-full mt-1 p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-medium min-h-[44px]"
                />
              </div>

              <div className="pt-4 border-t border-notion-border dark:border-zinc-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDetailRow(null)}
                  className="px-4 py-2 rounded-lg border border-notion-border text-xs font-semibold min-h-[44px]"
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
