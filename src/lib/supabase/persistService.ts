import { createClient } from '@/lib/supabase/client';

type Entity =
  | 'pages'
  | 'blocks'
  | 'events'
  | 'database_rows'
  | 'habits'
  | 'habit_logs'
  | 'databases'
  | 'database_properties'
  | 'database_views';

export const persistService = {
  async getCurrentUser() {
    const supabase = createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) throw new Error('[PERSIST] Usuário não autenticado no Supabase');
    return user;
  },

  // GENERIC CREATE WITH OWNER_ID VERIFICATION
  async create<T>(table: Entity, payload: any): Promise<T> {
    const user = await this.getCurrentUser();
    const supabase = createClient();

    const dataToInsert = { ...payload, owner_id: user.id };
    delete dataToInsert.created_at;
    delete dataToInsert.updated_at;

    const { data, error } = await supabase.from(table).insert(dataToInsert).select().single();

    if (error) {
      console.error(`[PERSIST CREATE ${table}] Erro ao inserir registro:`, error, payload);
      throw error;
    }
    return data as T;
  },

  // GENERIC UPDATE WITH OWNER_ID STRICT FILTER
  async update<T>(table: Entity, id: string, updates: any): Promise<T> {
    const user = await this.getCurrentUser();
    const supabase = createClient();

    const cleanUpdates = { ...updates };
    delete cleanUpdates.id;
    delete cleanUpdates.owner_id;
    delete cleanUpdates.created_at;
    cleanUpdates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from(table)
      .update(cleanUpdates)
      .eq('id', id)
      .eq('owner_id', user.id)
      .select()
      .single();

    if (error) {
      console.error(`[PERSIST UPDATE ${table} ${id}] Erro ao atualizar registro:`, error, updates);
      throw error;
    }
    return data as T;
  },

  // GENERIC DELETE (HARD OR SOFT DELETE)
  async delete(table: Entity, id: string, opts?: { soft?: boolean; softField?: string }) {
    const user = await this.getCurrentUser();
    const supabase = createClient();

    if (opts?.soft) {
      const field = opts.softField || 'is_trashed';
      const { error } = await supabase
        .from(table)
        .update({ [field]: true, updated_at: new Date().toISOString() })
        .eq('id', id)
        .eq('owner_id', user.id);

      if (error) {
        console.error(`[PERSIST SOFT DELETE ${table} ${id}] Erro ao mover para a lixeira:`, error);
        throw error;
      }
      return;
    }

    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id)
      .eq('owner_id', user.id);

    if (error) {
      console.error(`[PERSIST DELETE ${table} ${id}] Erro ao excluir registro:`, error);
      throw error;
    }
  },

  // GENERIC LIST BY OWNER
  async list<T>(table: Entity, filters?: Record<string, any>): Promise<T[]> {
    const user = await this.getCurrentUser();
    const supabase = createClient();

    let query = supabase.from(table).select('*').eq('owner_id', user.id);

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        query = query.eq(key, value);
      }
    }

    const { data, error } = await query;
    if (error) {
      console.error(`[PERSIST LIST ${table}] Erro ao consultar registros:`, error);
      throw error;
    }
    return (data || []) as T[];
  }
};
