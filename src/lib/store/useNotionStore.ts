import { create } from 'zustand';
import { Page, Block, BlockType, DatabaseRow, EventItem, Habit, HabitLog } from '@/types';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';

const LOCAL_STORAGE_KEY = 'crazy_style_notion_v2_store';

interface NotionStoreState {
  pages: Page[];
  blocks: Record<string, Block[]>; // page_id -> Block[]
  events: EventItem[];
  habits: Habit[];
  habitLogs: HabitLog[];
  financeRows: DatabaseRow[];
  quickInbox: Array<{ id: string; text: string; created_at: string }>;

  activePageId: string | null;
  isSidebarOpen: boolean;
  isCommandPaletteOpen: boolean;
  isQuickCaptureOpen: boolean;
  isEyeModalOpen: boolean;
  selectedEyeData: Record<string, any> | null;
  theme: 'light' | 'dark';
  searchQuery: string;
  isLoading: boolean;

  // Actions
  loadAllData: () => Promise<void>;
  setPages: (pages: Page[]) => void;
  setActivePageId: (id: string | null) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setQuickCaptureOpen: (open: boolean) => void;
  openEyeModal: (data: Record<string, any>) => void;
  closeEyeModal: () => void;
  toggleTheme: () => void;
  setSearchQuery: (query: string) => void;

  // Page CRUD (Safe Async + Rollback + Supabase)
  addPage: (page: Partial<Page>) => Promise<Page>;
  updatePage: (id: string, updates: Partial<Page>) => Promise<void>;
  deletePage: (id: string) => Promise<void>;
  restorePage: (id: string) => Promise<void>;
  permanentDeletePage: (id: string) => Promise<void>;
  toggleFavoritePage: (id: string) => Promise<void>;

  // Block CRUD
  setPageBlocks: (pageId: string, blocks: Block[]) => void;
  addBlock: (pageId: string, block: Partial<Block>) => Promise<Block>;
  updateBlock: (blockId: string, updates: Partial<Block>) => Promise<void>;
  deleteBlock: (pageId: string, blockId: string) => Promise<void>;

  // Event CRUD (Calendar)
  addEvent: (event: Partial<EventItem>) => Promise<EventItem>;
  updateEvent: (id: string, updates: Partial<EventItem>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;

  // Finance Row CRUD
  addFinanceRow: (row: Partial<DatabaseRow>) => Promise<DatabaseRow>;
  updateFinanceRow: (id: string, updates: Partial<DatabaseRow>) => Promise<void>;
  deleteFinanceRow: (id: string) => Promise<void>;

  // Habit CRUD
  addHabit: (habit: Partial<Habit>) => Promise<Habit>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitLog: (habitId: string, date: string) => Promise<void>;

  // Quick Capture
  addQuickNote: (text: string) => Promise<void>;
  convertQuickNoteToPage: (id: string) => Promise<void>;
}

// Initial Seed Pages if Storage/Supabase empty
const DEFAULT_INITIAL_PAGES: Page[] = [
  {
    id: 'welcome-page',
    title: 'Central de Operações Crazy Style',
    icon: '🚀',
    type: 'doc',
    is_favorite: true,
    is_trashed: false,
    position: 100,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    content: {
      properties: {
        status: 'concluido',
        category: 'trabalho',
        tags: ['bem-vindo', 'crazy-style'],
        priority: 'alta'
      }
    }
  },
  {
    id: 'agenda-page',
    title: 'Minha Agenda e Calendário',
    icon: '📅',
    type: 'doc',
    is_favorite: true,
    is_trashed: false,
    position: 200,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'finance-page',
    title: 'Controle Financeiro Mensal',
    icon: '💵',
    type: 'finance',
    is_favorite: true,
    is_trashed: false,
    position: 300,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'reunioes-page',
    title: 'Central de Reuniões',
    icon: '🤝',
    type: 'meeting',
    is_favorite: false,
    is_trashed: false,
    position: 400,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'rotinas-page',
    title: 'Rotinas e Hábitos Diários',
    icon: '🎯',
    type: 'habits',
    is_favorite: false,
    is_trashed: false,
    position: 500,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

const DEFAULT_INITIAL_BLOCKS: Record<string, Block[]> = {
  'welcome-page': [
    {
      id: 'b1',
      page_id: 'welcome-page',
      type: 'h1' as BlockType,
      content: { text: 'Notion Clone Executivo V4 - Persistência Real e Safe Mode' },
      position: 1
    },
    {
      id: 'b2',
      page_id: 'welcome-page',
      type: 'paragraph' as BlockType,
      content: { text: 'Tudo o que você editar ou excluir agora é sincronizado com o Supabase com rollback automático em caso de erro.' },
      position: 2
    },
    {
      id: 'b3',
      page_id: 'welcome-page',
      type: 'callout' as BlockType,
      content: { text: '⚡ Dica: Teste pressionar F5 após editar um título ou apagar uma nota.' },
      position: 3
    }
  ]
};

const DEFAULT_INITIAL_EVENTS: EventItem[] = [
  {
    id: 'e1',
    title: '🤝 Reunião de Alinhamento de Vendas',
    start_at: new Date().toISOString().split('T')[0] + 'T10:00:00',
    end_at: new Date().toISOString().split('T')[0] + 'T11:30:00',
    description: 'Definição das metas de faturamento e apresentações da loja',
    location: 'Google Meet'
  },
  {
    id: 'e2',
    title: '💵 Fechamento Financeiro Mensal',
    start_at: new Date().toISOString().split('T')[0] + 'T15:30:00',
    end_at: new Date().toISOString().split('T')[0] + 'T17:00:00',
    description: 'Revisão dos lançamentos no banco de dados',
    location: 'Escritório'
  }
];

const DEFAULT_INITIAL_FINANCE: DatabaseRow[] = [
  {
    id: 'row-1',
    database_id: 'db-finance',
    properties: {
      Descricao: 'Desenvolvimento Sistema Crazy Style',
      Tipo: 'Entrada',
      'Valor (R$)': 4500,
      Categoria: 'Servicos',
      Data: new Date().toISOString().split('T')[0],
      Status: 'Pago',
      Cliente: 'Empresa Alpha',
      Comprovante: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop'
    },
    position: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'row-2',
    database_id: 'db-finance',
    properties: {
      Descricao: 'Servidores AWS & Supabase',
      Tipo: 'Saida',
      'Valor (R$)': 350,
      Categoria: 'Software',
      Data: new Date().toISOString().split('T')[0],
      Status: 'Pago',
      Cliente: 'Infra Cloud',
      Comprovante: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=600&auto=format&fit=crop'
    },
    position: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

// Helper to save state to LocalStorage for offline fallback
function saveToLocalStorage(state: Partial<NotionStoreState>) {
  if (typeof window === 'undefined') return;
  try {
    const payload = {
      pages: state.pages,
      blocks: state.blocks,
      events: state.events,
      financeRows: state.financeRows,
      habits: state.habits,
      habitLogs: state.habitLogs,
      quickInbox: state.quickInbox
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.error('Error writing to localStorage:', err);
  }
}

export const useNotionStore = create<NotionStoreState>((set, get) => ({
  pages: DEFAULT_INITIAL_PAGES,
  blocks: DEFAULT_INITIAL_BLOCKS,
  events: DEFAULT_INITIAL_EVENTS,
  habits: [
    { id: 'h1', name: 'Revisão Financeira Diária (Crazy Style)', icon: '💵', frequency: 'daily' },
    { id: 'h2', name: 'Alinhamento de Equipe / Metas', icon: '🎯', frequency: 'daily' },
    { id: 'h3', name: 'Postagem / Arte Loja Gamer', icon: '🎮', frequency: 'daily' }
  ],
  habitLogs: [
    { id: 'hl1', habit_id: 'h1', date: new Date().toISOString().split('T')[0], completed: true },
    { id: 'hl2', habit_id: 'h2', date: new Date().toISOString().split('T')[0], completed: true }
  ],
  financeRows: DEFAULT_INITIAL_FINANCE,
  quickInbox: [
    { id: 'q1', text: 'Reunião com cliente sobre campanha de promoção gamer', created_at: new Date().toISOString() },
    { id: 'q2', text: 'Conferir fechamento do faturamento do mês', created_at: new Date().toISOString() }
  ],

  activePageId: 'welcome-page',
  isSidebarOpen: true,
  isCommandPaletteOpen: false,
  isQuickCaptureOpen: false,
  isEyeModalOpen: false,
  selectedEyeData: null,
  theme: 'light',
  searchQuery: '',
  isLoading: false,

  // Load All Data from Supabase with LocalStorage Sync Fallback
  loadAllData: async () => {
    set({ isLoading: true });
    try {
      // 1. Try reading from LocalStorage first for instant render
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          set({
            pages: parsed.pages || DEFAULT_INITIAL_PAGES,
            blocks: parsed.blocks || DEFAULT_INITIAL_BLOCKS,
            events: parsed.events || DEFAULT_INITIAL_EVENTS,
            financeRows: parsed.financeRows || DEFAULT_INITIAL_FINANCE,
            habits: parsed.habits || get().habits,
            habitLogs: parsed.habitLogs || get().habitLogs,
            quickInbox: parsed.quickInbox || get().quickInbox
          });
        }
      }

      // 2. Query Supabase if logged in
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const [pagesRes, eventsRes, rowsRes, habitsRes, logsRes] = await Promise.all([
          supabase.from('pages').select('*').eq('owner_id', user.id).order('position'),
          supabase.from('events').select('*').eq('owner_id', user.id),
          supabase.from('database_rows').select('*').eq('owner_id', user.id),
          supabase.from('habits').select('*').eq('owner_id', user.id),
          supabase.from('habit_logs').select('*').eq('owner_id', user.id)
        ]);

        const nextPages = pagesRes.data && pagesRes.data.length > 0 ? pagesRes.data : DEFAULT_INITIAL_PAGES;
        const nextEvents = eventsRes.data || [];
        const nextRows = rowsRes.data && rowsRes.data.length > 0 ? rowsRes.data : DEFAULT_INITIAL_FINANCE;
        const nextHabits = habitsRes.data && habitsRes.data.length > 0 ? habitsRes.data : get().habits;
        const nextLogs = logsRes.data || [];

        set({
          pages: nextPages,
          events: nextEvents,
          financeRows: nextRows,
          habits: nextHabits,
          habitLogs: nextLogs
        });

        saveToLocalStorage({
          pages: nextPages,
          events: nextEvents,
          financeRows: nextRows,
          habits: nextHabits,
          habitLogs: nextLogs
        });
      }
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  setPages: (pages) => set({ pages }),
  setActivePageId: (id) => set({ activePageId: id }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),
  setCommandPaletteOpen: (open) => set({ isCommandPaletteOpen: open }),
  setQuickCaptureOpen: (open) => set({ isQuickCaptureOpen: open }),
  openEyeModal: (data) => set({ isEyeModalOpen: true, selectedEyeData: data }),
  closeEyeModal: () => set({ isEyeModalOpen: false, selectedEyeData: null }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
  setSearchQuery: (query) => set({ searchQuery: query }),

  // PAGE CRUD (Safe Async + Rollback + Supabase)
  addPage: async (pageData) => {
    const newPage: Page = {
      id: `page-${Date.now()}`,
      title: pageData.title || 'Nova Anotação',
      icon: pageData.icon || '📝',
      type: pageData.type || 'doc',
      parent_id: pageData.parent_id || null,
      is_favorite: false,
      is_trashed: false,
      position: Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      content: pageData.content || {
        properties: {
          status: 'em_andamento',
          category: 'trabalho',
          tags: ['geral'],
          priority: 'media'
        }
      }
    };

    const firstBlock: Block = {
      id: `b-${Date.now()}`,
      page_id: newPage.id,
      type: 'paragraph' as BlockType,
      content: { text: '' },
      position: 1
    };

    // Optimistic Update
    set((state) => {
      const nextPages = [...state.pages, newPage];
      const nextBlocks: Record<string, Block[]> = {
        ...state.blocks,
        [newPage.id]: [firstBlock]
      };
      saveToLocalStorage({ ...state, pages: nextPages, blocks: nextBlocks });
      return { pages: nextPages, blocks: nextBlocks, activePageId: newPage.id };
    });

    // Supabase Persistence
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('pages').insert({
          id: newPage.id,
          title: newPage.title,
          icon: newPage.icon,
          type: newPage.type,
          parent_id: newPage.parent_id,
          owner_id: user.id,
          content: newPage.content
        });
        if (error) throw error;
      }
    } catch (err) {
      console.error('Supabase page insert error (saved in localStorage):', err);
    }

    return newPage;
  },

  // SAFE UPDATE PAGE (Com snapshot oldPages + rollback + owner_id)
  updatePage: async (id, updates) => {
    const oldPages = get().pages;
    const oldPage = oldPages.find((p) => p.id === id);
    if (!oldPage) return;

    // 1. Optimistic Update
    set((state) => {
      const nextPages = state.pages.map((p) => (p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p));
      saveToLocalStorage({ ...state, pages: nextPages });
      return { pages: nextPages };
    });

    // 2. Supabase Safe Update
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('pages')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', id)
          .eq('owner_id', user.id);

        if (error) throw error;
      }
    } catch (err: any) {
      console.error('[SAFE-UPDATE] Erro ao atualizar página:', err);
      // 3. Rollback em caso de erro no servidor
      set({ pages: oldPages });
      saveToLocalStorage({ pages: oldPages });
      toast.error(`Erro ao salvar alteração: ${err.message || 'Tente novamente'}`);
    }
  },

  // SAFE SOFT DELETE PAGE (is_trashed = true)
  deletePage: async (id) => {
    const oldPages = get().pages;

    // 1. Optimistic Soft Delete
    set((state) => {
      const nextPages = state.pages.map((p) => (p.id === id ? { ...p, is_trashed: true } : p));
      saveToLocalStorage({ ...state, pages: nextPages });
      return { pages: nextPages };
    });

    // 2. Supabase Soft Delete
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('pages')
          .update({ is_trashed: true })
          .eq('id', id)
          .eq('owner_id', user.id);

        if (error) throw error;
      }
    } catch (err: any) {
      console.error('[SAFE-DELETE] Erro ao mover para a lixeira:', err);
      set({ pages: oldPages });
      saveToLocalStorage({ pages: oldPages });
      toast.error('Erro ao excluir página. Estado restaurado.');
    }
  },

  // SAFE RESTORE PAGE
  restorePage: async (id) => {
    const oldPages = get().pages;

    set((state) => {
      const nextPages = state.pages.map((p) => (p.id === id ? { ...p, is_trashed: false } : p));
      saveToLocalStorage({ ...state, pages: nextPages });
      return { pages: nextPages };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('pages')
          .update({ is_trashed: false })
          .eq('id', id)
          .eq('owner_id', user.id);

        if (error) throw error;
      }
    } catch (err: any) {
      console.error('[SAFE-RESTORE] Erro ao restaurar página:', err);
      set({ pages: oldPages });
      saveToLocalStorage({ pages: oldPages });
      toast.error('Erro ao restaurar página.');
    }
  },

  // PERMANENT DELETE PAGE (Hard Delete da Lixeira)
  permanentDeletePage: async (id) => {
    const oldPages = get().pages;

    set((state) => {
      const nextPages = state.pages.filter((p) => p.id !== id);
      saveToLocalStorage({ ...state, pages: nextPages });
      return { pages: nextPages };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('pages').delete().eq('id', id).eq('owner_id', user.id);
        if (error) throw error;
      }
    } catch (err: any) {
      console.error('[SAFE-PERMANENT-DELETE] Erro ao excluir permanentemente:', err);
      set({ pages: oldPages });
      saveToLocalStorage({ pages: oldPages });
      toast.error('Erro ao excluir permanentemente.');
    }
  },

  toggleFavoritePage: async (id) => {
    const target = get().pages.find((p) => p.id === id);
    if (!target) return;

    const oldPages = get().pages;
    const newFav = !target.is_favorite;

    set((state) => {
      const nextPages = state.pages.map((p) => (p.id === id ? { ...p, is_favorite: newFav } : p));
      saveToLocalStorage({ ...state, pages: nextPages });
      return { pages: nextPages };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('pages')
          .update({ is_favorite: newFav })
          .eq('id', id)
          .eq('owner_id', user.id);

        if (error) throw error;
      }
    } catch (err) {
      console.error('Supabase toggle favorite error:', err);
      set({ pages: oldPages });
      saveToLocalStorage({ pages: oldPages });
    }
  },

  // BLOCK CRUD (Safe Async + Rollback)
  setPageBlocks: (pageId, blocks) => {
    set((state) => {
      const nextBlocks = { ...state.blocks, [pageId]: blocks };
      saveToLocalStorage({ ...state, blocks: nextBlocks });
      return { blocks: nextBlocks };
    });
  },

  addBlock: async (pageId, blockData) => {
    const newBlock: Block = {
      id: `b-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      page_id: pageId,
      type: (blockData.type || 'paragraph') as BlockType,
      content: blockData.content || { text: '' },
      position: (get().blocks[pageId]?.length || 0) + 1,
      parent_id: blockData.parent_id || null
    };

    set((state) => {
      const nextBlocks = {
        ...state.blocks,
        [pageId]: [...(state.blocks[pageId] || []), newBlock]
      };
      saveToLocalStorage({ ...state, blocks: nextBlocks });
      return { blocks: nextBlocks };
    });

    try {
      const supabase = createClient();
      const { error } = await supabase.from('blocks').insert({
        id: newBlock.id,
        page_id: pageId,
        type: newBlock.type,
        content: newBlock.content,
        position: newBlock.position
      });
      if (error) throw error;
    } catch (err) {
      console.error('Supabase add block error:', err);
    }

    return newBlock;
  },

  updateBlock: async (blockId, updates) => {
    const oldBlocks = get().blocks;

    set((state) => {
      const nextBlocks = { ...state.blocks };
      for (const pId in nextBlocks) {
        nextBlocks[pId] = nextBlocks[pId].map((b) => (b.id === blockId ? { ...b, ...updates } : b));
      }
      saveToLocalStorage({ ...state, blocks: nextBlocks });
      return { blocks: nextBlocks };
    });

    try {
      const supabase = createClient();
      const { error } = await supabase.from('blocks').update(updates).eq('id', blockId);
      if (error) throw error;
    } catch (err: any) {
      console.error('[SAFE-UPDATE-BLOCK] Erro:', err);
      set({ blocks: oldBlocks });
      saveToLocalStorage({ blocks: oldBlocks });
    }
  },

  deleteBlock: async (pageId, blockId) => {
    const oldBlocks = get().blocks;

    set((state) => {
      const nextBlocks = {
        ...state.blocks,
        [pageId]: (state.blocks[pageId] || []).filter((b) => b.id !== blockId)
      };
      saveToLocalStorage({ ...state, blocks: nextBlocks });
      return { blocks: nextBlocks };
    });

    try {
      const supabase = createClient();
      const { error } = await supabase.from('blocks').delete().eq('id', blockId);
      if (error) throw error;
    } catch (err: any) {
      console.error('[SAFE-DELETE-BLOCK] Erro:', err);
      set({ blocks: oldBlocks });
      saveToLocalStorage({ blocks: oldBlocks });
    }
  },

  // EVENT CRUD (Calendar Safe Update & Delete)
  addEvent: async (eventData) => {
    const newEvt: EventItem = {
      id: `evt-${Date.now()}`,
      title: eventData.title || 'Sem Título',
      start_at: eventData.start_at || new Date().toISOString(),
      end_at: eventData.end_at || new Date().toISOString(),
      description: eventData.description || '',
      location: eventData.location || ''
    };

    set((state) => {
      const nextEvents = [...state.events, newEvt];
      saveToLocalStorage({ ...state, events: nextEvents });
      return { events: nextEvents };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('events').insert({
          id: newEvt.id,
          title: newEvt.title,
          start_at: newEvt.start_at,
          end_at: newEvt.end_at,
          description: newEvt.description,
          location: newEvt.location,
          owner_id: user.id
        });
        if (error) throw error;
      }
    } catch (err) {
      console.error('Supabase add event error:', err);
    }

    return newEvt;
  },

  updateEvent: async (id, updates) => {
    const oldEvents = get().events;

    set((state) => {
      const nextEvents = state.events.map((e) => (e.id === id ? { ...e, ...updates } : e));
      saveToLocalStorage({ ...state, events: nextEvents });
      return { events: nextEvents };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('events').update(updates).eq('id', id).eq('owner_id', user.id);
        if (error) throw error;
      }
    } catch (err: any) {
      console.error('[SAFE-UPDATE-EVENT] Erro:', err);
      set({ events: oldEvents });
      saveToLocalStorage({ events: oldEvents });
      toast.error('Erro ao atualizar evento. Alteração revertida.');
    }
  },

  deleteEvent: async (id) => {
    const oldEvents = get().events;

    set((state) => {
      const nextEvents = state.events.filter((e) => e.id !== id);
      saveToLocalStorage({ ...state, events: nextEvents });
      return { events: nextEvents };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('events').delete().eq('id', id).eq('owner_id', user.id);
        if (error) throw error;
      }
    } catch (err: any) {
      console.error('[SAFE-DELETE-EVENT] Erro:', err);
      set({ events: oldEvents });
      saveToLocalStorage({ events: oldEvents });
      toast.error('Erro ao excluir evento. Estado restaurado.');
    }
  },

  // FINANCE ROW CRUD (Safe Update & Delete)
  addFinanceRow: async (rowData) => {
    const newRow: DatabaseRow = {
      id: `row-${Date.now()}`,
      database_id: rowData.database_id || 'db-finance',
      properties: rowData.properties || {},
      position: (get().financeRows.length || 0) + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    set((state) => {
      const nextRows = [...state.financeRows, newRow];
      saveToLocalStorage({ ...state, financeRows: nextRows });
      return { financeRows: nextRows };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('database_rows').insert({
          id: newRow.id,
          database_id: newRow.database_id,
          properties: newRow.properties,
          position: newRow.position,
          owner_id: user.id
        });
        if (error) throw error;
      }
    } catch (err) {
      console.error('Supabase add finance row error:', err);
    }

    return newRow;
  },

  updateFinanceRow: async (id, updates) => {
    const oldRows = get().financeRows;

    set((state) => {
      const nextRows = state.financeRows.map((r) => (r.id === id ? { ...r, ...updates } : r));
      saveToLocalStorage({ ...state, financeRows: nextRows });
      return { financeRows: nextRows };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('database_rows').update(updates).eq('id', id).eq('owner_id', user.id);
        if (error) throw error;
      }
    } catch (err: any) {
      console.error('[SAFE-UPDATE-FINANCE] Erro:', err);
      set({ financeRows: oldRows });
      saveToLocalStorage({ financeRows: oldRows });
      toast.error('Erro ao atualizar lançamento financeiro.');
    }
  },

  deleteFinanceRow: async (id) => {
    const oldRows = get().financeRows;

    set((state) => {
      const nextRows = state.financeRows.filter((r) => r.id !== id);
      saveToLocalStorage({ ...state, financeRows: nextRows });
      return { financeRows: nextRows };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('database_rows').delete().eq('id', id).eq('owner_id', user.id);
        if (error) throw error;
      }
    } catch (err: any) {
      console.error('[SAFE-DELETE-FINANCE] Erro:', err);
      set({ financeRows: oldRows });
      saveToLocalStorage({ financeRows: oldRows });
      toast.error('Erro ao excluir lançamento financeiro.');
    }
  },

  // HABITS CRUD (Safe Update & Delete)
  addHabit: async (habitData) => {
    const newH: Habit = {
      id: `h-${Date.now()}`,
      name: habitData.name || 'Novo Hábito',
      icon: habitData.icon || '🎯',
      frequency: habitData.frequency || 'daily'
    };

    set((state) => {
      const nextHabits = [...state.habits, newH];
      saveToLocalStorage({ ...state, habits: nextHabits });
      return { habits: nextHabits };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('habits').insert({
          id: newH.id,
          name: newH.name,
          icon: newH.icon,
          frequency: newH.frequency,
          owner_id: user.id
        });
        if (error) throw error;
      }
    } catch (err) {
      console.error('Supabase add habit error:', err);
    }

    return newH;
  },

  updateHabit: async (id, updates) => {
    const oldHabits = get().habits;

    set((state) => {
      const nextHabits = state.habits.map((h) => (h.id === id ? { ...h, ...updates } : h));
      saveToLocalStorage({ ...state, habits: nextHabits });
      return { habits: nextHabits };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('habits').update(updates).eq('id', id).eq('owner_id', user.id);
        if (error) throw error;
      }
    } catch (err: any) {
      console.error('[SAFE-UPDATE-HABIT] Erro:', err);
      set({ habits: oldHabits });
      saveToLocalStorage({ habits: oldHabits });
      toast.error('Erro ao atualizar hábito.');
    }
  },

  deleteHabit: async (id) => {
    const oldHabits = get().habits;
    const oldLogs = get().habitLogs;

    set((state) => {
      const nextHabits = state.habits.filter((h) => h.id !== id);
      const nextLogs = state.habitLogs.filter((l) => l.habit_id !== id);
      saveToLocalStorage({ ...state, habits: nextHabits, habitLogs: nextLogs });
      return { habits: nextHabits, habitLogs: nextLogs };
    });

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('habit_logs').delete().eq('habit_id', id).eq('owner_id', user.id);
        const { error } = await supabase.from('habits').delete().eq('id', id).eq('owner_id', user.id);
        if (error) throw error;
      }
    } catch (err: any) {
      console.error('[SAFE-DELETE-HABIT] Erro:', err);
      set({ habits: oldHabits, habitLogs: oldLogs });
      saveToLocalStorage({ habits: oldHabits, habitLogs: oldLogs });
      toast.error('Erro ao excluir hábito.');
    }
  },

  toggleHabitLog: async (habitId, dateStr) => {
    const existingLog = get().habitLogs.find((l) => l.habit_id === habitId && l.date === dateStr);
    const oldLogs = get().habitLogs;

    if (existingLog) {
      // Remove
      set((state) => {
        const nextLogs = state.habitLogs.filter((l) => l.id !== existingLog.id);
        saveToLocalStorage({ ...state, habitLogs: nextLogs });
        return { habitLogs: nextLogs };
      });

      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase.from('habit_logs').delete().eq('id', existingLog.id).eq('owner_id', user.id);
          if (error) throw error;
        }
      } catch (err) {
        console.error('Supabase toggle habit log error:', err);
        set({ habitLogs: oldLogs });
        saveToLocalStorage({ habitLogs: oldLogs });
      }
    } else {
      // Add
      const newLog: HabitLog = {
        id: `hl-${Date.now()}`,
        habit_id: habitId,
        date: dateStr,
        completed: true
      };

      set((state) => {
        const nextLogs = [...state.habitLogs, newLog];
        saveToLocalStorage({ ...state, habitLogs: nextLogs });
        return { habitLogs: nextLogs };
      });

      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase.from('habit_logs').insert({
            id: newLog.id,
            habit_id: habitId,
            date: dateStr,
            completed: true,
            owner_id: user.id
          });
          if (error) throw error;
        }
      } catch (err) {
        console.error('Supabase insert habit log error:', err);
        set({ habitLogs: oldLogs });
        saveToLocalStorage({ habitLogs: oldLogs });
      }
    }
  },

  // QUICK CAPTURE
  addQuickNote: async (text) => {
    if (!text.trim()) return;
    const newNote = { id: `q-${Date.now()}`, text: text.trim(), created_at: new Date().toISOString() };

    set((state) => {
      const nextInbox = [newNote, ...state.quickInbox];
      saveToLocalStorage({ ...state, quickInbox: nextInbox });
      return { quickInbox: nextInbox };
    });
  },

  convertQuickNoteToPage: async (id) => {
    const state = get();
    const note = state.quickInbox.find((n) => n.id === id);
    if (!note) return;

    await state.addPage({
      title: note.text.substring(0, 30),
      icon: '💡',
      type: 'doc'
    });

    set((s) => {
      const nextInbox = s.quickInbox.filter((n) => n.id !== id);
      saveToLocalStorage({ ...s, quickInbox: nextInbox });
      return { quickInbox: nextInbox };
    });
  }
}));
