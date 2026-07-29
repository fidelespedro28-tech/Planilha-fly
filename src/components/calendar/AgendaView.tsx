'use client';

import React, { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin, { EventResizeDoneArg } from '@fullcalendar/interaction';
import { EventDropArg } from '@fullcalendar/core';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { eventSchema } from '@/lib/validators';
import { rateLimit } from '@/lib/rateLimit';
import { logger } from '@/lib/logger';
import { toast } from 'sonner';
import { Plus, Calendar as CalendarIcon, Clock, MapPin, AlignLeft, Trash2, X, Check } from 'lucide-react';
import { EventItem } from '@/types';

export default function AgendaView() {
  // Optimized Shallow Selectors
  const events = useNotionStore((s) => s.events);
  const addEvent = useNotionStore((s) => s.addEvent);
  const updateEvent = useNotionStore((s) => s.updateEvent);
  const deleteEvent = useNotionStore((s) => s.deleteEvent);

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // New / Edit Form State
  const [title, setTitle] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');

  // Open modal for NEW event
  const handleOpenNew = () => {
    setSelectedEvent(null);
    setTitle('');
    const now = new Date();
    const nowStr = now.toISOString().slice(0, 16);
    const endStr = new Date(now.getTime() + 3600000).toISOString().slice(0, 16);
    setStartAt(nowStr);
    setEndAt(endStr);
    setDescription('');
    setLocation('');
    setIsModalOpen(true);
  };

  // Open modal for EDITING existing event
  const handleEventClick = (info: any) => {
    const evtId = info.event.id;
    const found = events.find((e) => e.id === evtId);
    if (found) {
      setSelectedEvent(found);
      setTitle(found.title);
      setStartAt(found.start_at ? new Date(found.start_at).toISOString().slice(0, 16) : '');
      setEndAt(found.end_at ? new Date(found.end_at).toISOString().slice(0, 16) : '');
      setDescription(found.description || '');
      setLocation(found.location || '');
      setIsModalOpen(true);
    }
  };

  // Save Event (Create or Update)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!rateLimit('save_event', 10, 60000)) {
      logger.cheatAttempt('Criação rápida de eventos bloqueada por Rate Limiting!');
      return;
    }

    // Zod Validation (Anti-Cheat: end_at > start_at)
    const valResult = eventSchema.safeParse({
      title: title.trim(),
      start_at: new Date(startAt).toISOString(),
      end_at: new Date(endAt).toISOString(),
      description,
      location
    });

    if (!valResult.success) {
      logger.cheatAttempt(valResult.error.errors[0].message);
      return;
    }

    setIsSaving(true);
    try {
      if (selectedEvent) {
        // UPDATE
        await updateEvent(selectedEvent.id, {
          title: title.trim(),
          start_at: new Date(startAt).toISOString(),
          end_at: new Date(endAt).toISOString(),
          description,
          location
        });
        toast.success('Evento atualizado!');
      } else {
        // CREATE
        await addEvent({
          title: title.trim(),
          start_at: new Date(startAt).toISOString(),
          end_at: new Date(endAt).toISOString(),
          description,
          location
        });
        toast.success('Novo evento agendado!');
      }

      setIsModalOpen(false);
    } catch (err) {
      logger.error('Erro ao salvar evento:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    await deleteEvent(deletingId);
    setDeletingId(null);
    setIsModalOpen(false);
    toast.success('Evento excluído!');
  };

  const handleEventDrop = async (dropInfo: EventDropArg) => {
    const evtId = dropInfo.event.id;
    if (dropInfo.event.start && dropInfo.event.end) {
      await updateEvent(evtId, {
        start_at: dropInfo.event.start.toISOString(),
        end_at: dropInfo.event.end.toISOString()
      });
      toast.success('Horário do evento atualizado via drag-and-drop!');
    }
  };

  const calendarEvents = events.map((e) => ({
    id: e.id,
    title: e.title,
    start: e.start_at,
    end: e.end_at,
    backgroundColor: '#2eaadc',
    borderColor: '#0081b5'
  }));

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl text-white flex items-center justify-between shadow-notion">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <CalendarIcon size={22} /> Agenda Executiva & Calendário (Anti-Cheat V4)
          </h1>
          <p className="text-xs opacity-90 mt-0.5">
            Clique em qualquer dia/evento para editar. O servidor garante validações de horários.
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2 bg-white text-blue-700 font-extrabold text-xs rounded-lg shadow hover:bg-zinc-100 transition-colors flex items-center gap-1 min-h-[44px]"
        >
          <Plus size={16} /> Novo Evento
        </button>
      </div>

      {/* FullCalendar Component */}
      <div className="p-4 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek'
          }}
          editable={true}
          selectable={true}
          events={calendarEvents}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          height="auto"
          locale="pt-br"
        />
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 w-full max-w-[95vw] sm:max-w-lg rounded-xl shadow-modal overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="p-3 border-b border-notion-border dark:border-zinc-800 flex items-center justify-between bg-blue-50 dark:bg-blue-950/30">
              <div className="font-bold text-xs flex items-center gap-1.5 text-blue-700 dark:text-blue-300">
                <CalendarIcon size={14} /> {selectedEvent ? 'Editar Evento' : 'Novo Evento'}
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 text-notion-muted hover:text-black min-h-[44px] min-w-[44px]">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-4 space-y-3 text-xs">
              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Título do Evento</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ex: Reunião de Alinhamento"
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none font-bold min-h-[44px]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="font-bold uppercase text-notion-muted text-[10px]">Início</label>
                  <input
                    type="datetime-local"
                    value={startAt}
                    onChange={(e) => setStartAt(e.target.value)}
                    className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none min-h-[44px]"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold uppercase text-notion-muted text-[10px]">Término</label>
                  <input
                    type="datetime-local"
                    value={endAt}
                    onChange={(e) => setEndAt(e.target.value)}
                    className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none min-h-[44px]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Local / Link</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="ex: Google Meet ou Sala 2"
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none min-h-[44px]"
                />
              </div>

              <div>
                <label className="font-bold uppercase text-notion-muted text-[10px]">Descrição / Pauta</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detalhes adicionais..."
                  className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-800 border border-notion-border dark:border-zinc-700 rounded-lg outline-none resize-none"
                  rows={3}
                />
              </div>

              <div className="pt-2 border-t border-notion-border flex items-center justify-between">
                {selectedEvent ? (
                  <button
                    type="button"
                    onClick={() => setDeletingId(selectedEvent.id)}
                    className="px-3 py-2 rounded-lg bg-rose-50 text-rose-600 font-bold text-xs flex items-center gap-1 min-h-[44px]"
                  >
                    <Trash2 size={13} /> Excluir
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-notion-border text-xs min-h-[44px]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors flex items-center gap-1 min-h-[44px]"
                  >
                    <Check size={14} /> Salvar Evento
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!deletingId}
        title="Excluir este evento?"
        description="O evento será removido permanentemente da sua agenda."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
}
