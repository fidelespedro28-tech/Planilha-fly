'use client';

import React, { useState } from 'react';
import { Target, CheckCircle2, Flame, Plus, Edit3, RotateCcw, X, Check, ShieldCheck } from 'lucide-react';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { persistService } from '@/lib/supabase/persistService';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { RowActions } from '@/components/ui/RowActions';
import { habitLogSchema, habitSchema } from '@/lib/validators';
import { rateLimit } from '@/lib/rateLimit';
import { logger } from '@/lib/logger';
import { toast } from 'sonner';
import { Habit, HabitLog } from '@/types';

export function HabitsTracker() {
  // Store Selectors
  const habits = useNotionStore((s) => s.habits);
  const habitLogs = useNotionStore((s) => s.habitLogs);
  const addHabit = useNotionStore((s) => s.addHabit);
  const updateHabit = useNotionStore((s) => s.updateHabit);
  const deleteHabit = useNotionStore((s) => s.deleteHabit);
  const toggleHabitLog = useNotionStore((s) => s.toggleHabitLog);

  const [newHabitName, setNewHabitName] = useState('');
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deletingHabitId, setDeletingHabitId] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];

  // Generate last 14 days for check grid
  const days: string[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }

  // TOGGLE DAY - PERSISTÊNCIA REAL COM SUPABASE
  const handleToggleDay = async (habitId: string, dateStr: string) => {
    const logCheck = habitLogSchema.safeParse({ habit_id: habitId, date: dateStr });
    if (!logCheck.success) {
      logger.cheatAttempt(logCheck.error.errors[0].message);
      toast.error('Data inválida para registro');
      return;
    }

    try {
      await toggleHabitLog(habitId, dateStr);
      toast.success('Hábito sincronizado com o banco de dados!');
    } catch (err: any) {
      console.error('[PERSIST HABITS] Erro ao alternar hábito:', err);
      toast.error('Erro ao salvar no servidor. Tente novamente.');
    }
  };

  // ADD HABIT
  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!rateLimit('add_habit', 5, 60000)) {
      logger.cheatAttempt('Criação rápida de hábitos bloqueada!');
      return;
    }

    const valResult = habitSchema.safeParse({ name: newHabitName.trim(), frequency: 'daily' });
    if (!valResult.success) {
      toast.error('Nome de hábito inválido');
      return;
    }

    try {
      await addHabit({
        name: newHabitName.trim(),
        icon: '🎯',
        frequency: 'daily'
      });
      setNewHabitName('');
      toast.success('Novo hábito cadastrado e salvo!');
    } catch (err) {
      toast.error('Erro ao cadastrar hábito.');
    }
  };

  // DUPLICATE
  const handleDuplicate = async (h: Habit) => {
    await addHabit({
      name: `${h.name} (Cópia)`,
      icon: h.icon,
      frequency: h.frequency
    });
    toast.success('Hábito duplicado no servidor!');
  };

  // DELETE
  const handleConfirmDelete = async () => {
    if (!deletingHabitId) return;
    await deleteHabit(deletingHabitId);
    setDeletingHabitId(null);
    toast.success('Hábito e histórico excluídos com sucesso!');
  };

  // SAVE EDIT
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHabit) return;

    await updateHabit(editingHabit.id, {
      name: editingHabit.name,
      icon: editingHabit.icon
    });
    setEditingHabit(null);
    toast.success('Hábito atualizado no Supabase!');
  };

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="p-4 bg-zinc-900 text-white dark:bg-zinc-800 rounded-xl flex items-center justify-between shadow-notion border border-zinc-800">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Target size={20} className="text-rose-400" /> Rotinas e Tracker de Hábitos
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Clique nos dias para marcar ou desmarcar. Todas as marcações salvam em tempo real no Supabase.
          </p>
        </div>

        <span className="hidden sm:flex items-center gap-1 px-3 py-1 bg-zinc-800 text-zinc-300 border border-zinc-700 rounded-full text-xs font-bold">
          <ShieldCheck size={14} className="text-emerald-400" /> Sincronização Ativa
        </span>
      </div>

      {/* Add Habit Form */}
      <form onSubmit={handleAddHabit} className="flex flex-col sm:flex-row gap-2 bg-zinc-50 dark:bg-zinc-800/40 p-3 rounded-xl border border-notion-border dark:border-zinc-800">
        <input
          type="text"
          value={newHabitName}
          onChange={(e) => setNewHabitName(e.target.value)}
          placeholder="Nome do hábito ou rotina..."
          className="flex-1 px-3 py-2 bg-white dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg text-xs outline-none min-h-[44px]"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1 transition-colors min-h-[44px]"
        >
          <Plus size={16} /> Adicionar Hábito
        </button>
      </form>

      {/* Habit Grid List */}
      <div className="space-y-3">
        {habits.map((habit) => {
          // Calculate streak from habitLogs
          const habitDoneLogs = habitLogs.filter((l) => l.habit_id === habit.id && l.completed);
          const streakCount = habitDoneLogs.length;

          return (
            <div
              key={habit.id}
              className="p-3.5 sm:p-4 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl shadow-xs space-y-3 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-notion-text dark:text-notion-textDark">
                  <span className="text-lg">{habit.icon || '🎯'}</span>
                  <span>{habit.name}</span>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-full font-bold text-[10px] sm:text-xs">
                    <Flame size={13} className="fill-amber-500" />
                    <span>{streakCount}d</span>
                  </div>

                  <RowActions
                    onEdit={() => setEditingHabit(habit)}
                    onDuplicate={() => handleDuplicate(habit)}
                    onDelete={() => setDeletingHabitId(habit.id)}
                    deleteTitle="Excluir este hábito?"
                    compact={true}
                  />
                </div>
              </div>

              {/* GitHub-style Check Grid */}
              <div className="flex items-center justify-between overflow-x-auto pt-2 border-t border-notion-border dark:border-zinc-800 gap-1.5 pb-1">
                {days.map((dateStr) => {
                  const isDone = habitLogs.some((l) => l.habit_id === habit.id && l.date === dateStr && l.completed);
                  const isTodayStr = dateStr === today;
                  return (
                    <button
                      key={dateStr}
                      onClick={() => handleToggleDay(habit.id, dateStr)}
                      className={`flex flex-col items-center p-1.5 rounded-lg transition-all min-w-[36px] min-h-[44px] justify-center ${
                        isDone
                          ? 'bg-emerald-500 text-white shadow-xs scale-105'
                          : isTodayStr
                          ? 'bg-amber-100 dark:bg-amber-950/50 border border-amber-500 text-amber-700'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-notion-muted hover:bg-zinc-200'
                      }`}
                      title={`${dateStr}: ${isDone ? 'Concluído' : 'Pendente'}`}
                    >
                      <span className="text-[9px] font-mono">{dateStr.slice(8)}</span>
                      <CheckCircle2 size={16} className={`mt-1 ${isDone ? 'fill-white text-emerald-500' : 'opacity-40'}`} />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* EDIT MODAL */}
      {editingHabit && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-[95vw] sm:max-w-md rounded-xl shadow-modal overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-3 border-b border-notion-border dark:border-zinc-800 flex items-center justify-between bg-zinc-900 text-white">
              <div className="font-bold text-xs flex items-center gap-1.5 text-rose-400">
                <Edit3 size={14} /> Editar Hábito
              </div>
              <button onClick={() => setEditingHabit(null)} className="p-1.5 hover:bg-white/20 rounded min-h-[44px] min-w-[44px]">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-4 space-y-3 text-xs">
              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Nome do Hábito</label>
                <input
                  type="text"
                  value={editingHabit.name}
                  onChange={(e) => setEditingHabit({ ...editingHabit, name: e.target.value })}
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                  required
                />
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Ícone</label>
                <input
                  type="text"
                  value={editingHabit.icon || '🎯'}
                  onChange={(e) => setEditingHabit({ ...editingHabit, icon: e.target.value })}
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none min-h-[44px]"
                />
              </div>

              <div className="pt-2 border-t border-notion-border flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingHabit(null)}
                  className="px-3 py-2 rounded-lg border border-notion-border text-xs min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors flex items-center gap-1 min-h-[44px]"
                >
                  <Check size={14} /> Salvar no Supabase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!deletingHabitId}
        title="Excluir este hábito?"
        description="O hábito e todo o histórico de marcações salvos no Supabase serão apagados."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingHabitId(null)}
      />
    </div>
  );
}
