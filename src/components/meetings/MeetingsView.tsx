'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { persistService } from '@/lib/supabase/persistService';
import { RowActions } from '@/components/ui/RowActions';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { toast } from 'sonner';
import { Users, Plus, Calendar, Clock, CheckCircle2, Edit3, X, Check } from 'lucide-react';
import { EventItem } from '@/types';

export function MeetingsView() {
  const router = useRouter();

  // Store Selectors
  const events = useNotionStore((s) => s.events);
  const addEvent = useNotionStore((s) => s.addEvent);
  const updateEvent = useNotionStore((s) => s.updateEvent);
  const deleteEvent = useNotionStore((s) => s.deleteEvent);
  const addPage = useNotionStore((s) => s.addPage);

  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // New Meeting Creation Page
  const handleCreateMeetingPage = async () => {
    const newPage = await addPage({
      title: 'Ata de Reunião: ' + new Date().toLocaleDateString('pt-BR'),
      icon: '🤝',
      type: 'meeting'
    });
    toast.success('Ata de reunião criada e salva!');
    router.push(`/page/${newPage.id}`);
  };

  // Duplicate Meeting
  const handleDuplicate = async (evt: EventItem) => {
    const newEvt = await addEvent({
      title: `${evt.title} (Cópia)`,
      start_at: evt.start_at,
      end_at: evt.end_at,
      description: evt.description,
      location: evt.location
    });
    toast.success('Reunião duplicada no Supabase!');
  };

  // Delete Meeting (Hard Delete Persistido)
  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    await deleteEvent(deletingId);
    setDeletingId(null);
    toast.success('Reunião apagada permanentemente do banco de dados!');
  };

  // Save Edit Meeting
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;

    await updateEvent(editingEvent.id, {
      title: editingEvent.title,
      start_at: editingEvent.start_at,
      end_at: editingEvent.end_at,
      description: editingEvent.description,
      location: editingEvent.location
    });

    setEditingEvent(null);
    toast.success('Reunião atualizada no banco de dados!');
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="p-4 bg-zinc-900 text-white dark:bg-zinc-800 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-notion border border-zinc-800">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Users size={20} className="text-purple-400" /> Central de Reuniões e Atas
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Crie atas de reunião salvas no banco de dados. Alterações e exclusões persistem após F5 e em outros computadores.
          </p>
        </div>

        <button
          onClick={handleCreateMeetingPage}
          className="w-full sm:w-auto px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 min-h-[44px]"
        >
          <Plus size={16} /> Nova Ata de Reunião
        </button>
      </div>

      {/* Meeting Cards List from Supabase Events Store */}
      {events.length === 0 ? (
        <div className="py-16 border border-dashed border-notion-border dark:border-zinc-800 rounded-xl text-center space-y-2">
          <Users size={24} className="mx-auto text-notion-muted" />
          <h3 className="font-bold text-sm">Nenhuma reunião agendada</h3>
          <p className="text-xs text-notion-muted">Clique acima para criar uma nova ata de reunião.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="p-4 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl shadow-xs space-y-3 group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-full font-bold text-[10px] uppercase mb-1 bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                    Reunião / Compromisso
                  </span>
                  <h3 className="font-bold text-sm text-notion-text dark:text-notion-textDark">{evt.title}</h3>
                </div>

                <RowActions
                  onEdit={() => setEditingEvent(evt)}
                  onDuplicate={() => handleDuplicate(evt)}
                  onDelete={() => setDeletingId(evt.id)}
                  deleteTitle="Excluir esta reunião?"
                />
              </div>

              <div className="flex items-center gap-4 text-xs text-notion-muted">
                <span className="flex items-center gap-1">
                  <Calendar size={13} /> {new Date(evt.start_at).toLocaleDateString('pt-BR')}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={13} /> {new Date(evt.start_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {evt.description && (
                <p className="text-xs text-notion-muted bg-zinc-50 dark:bg-zinc-800/50 p-2 rounded-lg border border-notion-border dark:border-zinc-800">
                  {evt.description}
                </p>
              )}

              {evt.location && (
                <div className="flex items-center gap-1.5 text-xs text-purple-600 dark:text-purple-400 font-medium">
                  <CheckCircle2 size={13} />
                  <span>Local: {evt.location}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* EDIT MODAL */}
      {editingEvent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-[95vw] sm:max-w-lg rounded-xl shadow-modal overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-3 border-b border-notion-border dark:border-zinc-800 flex items-center justify-between bg-zinc-900 text-white">
              <div className="font-bold text-xs flex items-center gap-1.5 text-purple-400">
                <Edit3 size={14} /> Editar Reunião
              </div>
              <button onClick={() => setEditingEvent(null)} className="p-1.5 hover:bg-white/20 rounded min-h-[44px] min-w-[44px]">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-4 space-y-3 text-xs">
              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Título da Reunião</label>
                <input
                  type="text"
                  value={editingEvent.title}
                  onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                  required
                />
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Descrição / Pauta</label>
                <textarea
                  value={editingEvent.description || ''}
                  onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none resize-none min-h-[60px]"
                  rows={2}
                />
              </div>

              <div className="pt-2 border-t border-notion-border flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="px-3 py-1.5 rounded-lg border border-notion-border text-xs min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-colors flex items-center gap-1 min-h-[44px]"
                >
                  <Check size={14} /> Salvar no Banco
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!deletingId}
        title="Excluir esta reunião permanentemente?"
        description="A pauta e o registro desta reunião serão excluídos do banco de dados e não voltarão ao dar F5."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
}
