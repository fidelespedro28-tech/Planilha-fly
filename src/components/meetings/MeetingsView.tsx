'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { RowActions } from '@/components/ui/RowActions';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { toast } from 'sonner';
import { Users, Plus, Calendar, Clock, CheckCircle2, Edit3, X, Check } from 'lucide-react';

interface MeetingItem {
  id: string;
  title: string;
  date: string;
  time: string;
  participants: string[];
  summary: string;
  actionItems: string[];
  status: 'agendada' | 'em_andamento' | 'concluida';
}

const INITIAL_MEETINGS: MeetingItem[] = [
  {
    id: 'm1',
    title: 'Alinhamento Semanal: Equipe Crazy Style',
    date: new Date().toISOString().split('T')[0],
    time: '14:00 às 15:00',
    participants: ['Copy', 'Dev Lead', 'UI Specialist'],
    summary: 'Definição das metas de refatoração e prioridades do mês.',
    actionItems: ['Implementar CRUD com confirmação', 'Melhorar SEO e Performance'],
    status: 'concluida'
  },
  {
    id: 'm2',
    title: 'Design Review: Loja Gamer Visual',
    date: new Date().toISOString().split('T')[0],
    time: '16:30 às 17:30',
    participants: ['Copy', 'Designer'],
    summary: 'Aprovação de banners e artes da nova landing page gamer.',
    actionItems: ['Ajustar contraste para WCAG 4.5:1', 'Exportar logos em alta resolução'],
    status: 'agendada'
  }
];

export function MeetingsView() {
  const router = useRouter();

  // Optimized Shallow Selectors
  const addPage = useNotionStore((s) => s.addPage);

  const [meetings, setMeetings] = useState<MeetingItem[]>(INITIAL_MEETINGS);
  const [editingMeeting, setEditingMeeting] = useState<MeetingItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCreateMeeting = async () => {
    const newPage = await addPage({
      title: 'Ata de Reunião: ' + new Date().toLocaleDateString('pt-BR'),
      icon: '🤝',
      type: 'meeting'
    });
    toast.success('Ata de reunião criada com sucesso!');
    router.push(`/page/${newPage.id}`);
  };

  const handleDuplicate = (m: MeetingItem) => {
    const dup: MeetingItem = {
      ...m,
      id: `m-${Date.now()}`,
      title: `${m.title} (Cópia)`
    };
    setMeetings([...meetings, dup]);
    toast.success('Reunião duplicada!');
  };

  const handleConfirmDelete = () => {
    if (!deletingId) return;
    setMeetings(meetings.filter((m) => m.id !== deletingId));
    setDeletingId(null);
    toast.success('Reunião excluída!');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMeeting) return;

    setMeetings(meetings.map((m) => (m.id === editingMeeting.id ? editingMeeting : m)));
    setEditingMeeting(null);
    toast.success('Reunião atualizada!');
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
            Crie atas de reunião estruturadas em 1 clique e acompanhe o status dos encaminhamentos.
          </p>
        </div>

        <button
          onClick={handleCreateMeeting}
          className="w-full sm:w-auto px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 min-h-[44px]"
        >
          <Plus size={16} /> Nova Ata de Reunião
        </button>
      </div>

      {/* Meeting Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {meetings.map((meeting) => (
          <div
            key={meeting.id}
            className="p-4 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl shadow-xs space-y-3 group"
          >
            <div className="flex items-start justify-between">
              <div>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full font-bold text-[10px] uppercase mb-1 ${
                    meeting.status === 'concluida'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                  }`}
                >
                  {meeting.status}
                </span>
                <h3 className="font-bold text-sm text-notion-text dark:text-notion-textDark">{meeting.title}</h3>
              </div>

              <RowActions
                onEdit={() => setEditingMeeting(meeting)}
                onDuplicate={() => handleDuplicate(meeting)}
                onDelete={() => setDeletingId(meeting.id)}
                deleteTitle="Excluir esta reunião?"
              />
            </div>

            <div className="flex items-center gap-4 text-xs text-notion-muted">
              <span className="flex items-center gap-1">
                <Calendar size={13} /> {meeting.date}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={13} /> {meeting.time}
              </span>
            </div>

            <p className="text-xs text-notion-muted bg-zinc-50 dark:bg-zinc-800/50 p-2 rounded-lg border border-notion-border dark:border-zinc-800">
              {meeting.summary}
            </p>

            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-notion-muted">Encaminhamentos:</div>
              {meeting.actionItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-xs">
                  <CheckCircle2 size={13} className="text-purple-500" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* EDIT MODAL */}
      {editingMeeting && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-[95vw] sm:max-w-lg rounded-xl shadow-modal overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-3 border-b border-notion-border dark:border-zinc-800 flex items-center justify-between bg-zinc-900 text-white">
              <div className="font-bold text-xs flex items-center gap-1.5 text-purple-400">
                <Edit3 size={14} /> Editar Reunião
              </div>
              <button onClick={() => setEditingMeeting(null)} className="p-1.5 hover:bg-white/20 rounded min-h-[44px] min-w-[44px]">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-4 space-y-3 text-xs">
              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Título da Reunião</label>
                <input
                  type="text"
                  value={editingMeeting.title}
                  onChange={(e) => setEditingMeeting({ ...editingMeeting, title: e.target.value })}
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold uppercase text-notion-muted text-[10px]">Data</label>
                  <input
                    type="date"
                    value={editingMeeting.date}
                    onChange={(e) => setEditingMeeting({ ...editingMeeting, date: e.target.value })}
                    className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="font-bold uppercase text-notion-muted text-[10px]">Horário</label>
                  <input
                    type="text"
                    value={editingMeeting.time}
                    onChange={(e) => setEditingMeeting({ ...editingMeeting, time: e.target.value })}
                    className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Resumo e Pauta</label>
                <textarea
                  value={editingMeeting.summary}
                  onChange={(e) => setEditingMeeting({ ...editingMeeting, summary: e.target.value })}
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none resize-none min-h-[60px]"
                  rows={2}
                />
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Status</label>
                <select
                  value={editingMeeting.status}
                  onChange={(e) => setEditingMeeting({ ...editingMeeting, status: e.target.value as any })}
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                >
                  <option value="agendada">Agendada</option>
                  <option value="em_andamento">Em Andamento</option>
                  <option value="concluida">Concluída</option>
                </select>
              </div>

              <div className="pt-2 border-t border-notion-border flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingMeeting(null)}
                  className="px-3 py-1.5 rounded-lg border border-notion-border text-xs min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-colors flex items-center gap-1 min-h-[44px]"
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
        isOpen={!!deletingId}
        title="Excluir esta reunião?"
        description="A pauta e o histórico desta reunião serão permanentemente apagados."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
}
