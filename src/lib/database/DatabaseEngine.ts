import { createClient } from '@/lib/supabase/client';
import { z } from 'zod';
import { logger } from '@/lib/logger';

export const propertySchema = z.object({
  name: z.string().min(1).max(50).trim(),
  type: z.enum([
    'text',
    'number',
    'select',
    'multi_select',
    'date',
    'checkbox',
    'url',
    'person',
    'files',
    'formula',
    'relation',
    'status'
  ]),
  options: z
    .object({
      select_options: z.array(z.object({ label: z.string(), color: z.string() })).optional(),
      formula: z.string().optional(),
      relation_database_id: z.string().optional()
    })
    .optional()
});

export const rowSchema = z.object({
  properties: z.record(z.any())
});

export class DatabaseEngine {
  private cache = new Map<string, { data: any; ts: number }>();
  private CACHE_TTL = 30000; // 30 seconds

  private getCache(key: string) {
    const c = this.cache.get(key);
    if (c && Date.now() - c.ts < this.CACHE_TTL) return c.data;
    return null;
  }

  private clearCache(keyPrefix?: string) {
    if (!keyPrefix) {
      this.cache.clear();
      return;
    }
    for (const key of this.cache.keys()) {
      if (key.startsWith(keyPrefix)) this.cache.delete(key);
    }
  }

  // LIST DATABASES BY PAGE
  async listDatabases(pageId: string) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('[DatabaseEngine] Usuário não autenticado');

    const { data, error } = await supabase
      .from('databases')
      .select('id, page_id, name, owner_id, created_at')
      .eq('page_id', pageId)
      .eq('owner_id', user.id)
      .order('created_at');

    if (error) {
      console.error('[DatabaseEngine] Erro ao listar databases:', error);
      throw error;
    }
    return data || [];
  }

  // LIST PROPERTIES (COLUNAS) WITH CACHE
  async listProperties(databaseId: string) {
    const cacheKey = `props_${databaseId}`;
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const supabase = createClient();
    const { data, error } = await supabase
      .from('database_properties')
      .select('id, database_id, name, type, options, position')
      .eq('database_id', databaseId)
      .order('position');

    if (error) {
      console.error('[DatabaseEngine] Erro ao listar propriedades:', error);
      throw error;
    }

    this.cache.set(cacheKey, { data: data || [], ts: Date.now() });
    return data || [];
  }

  // LIST ROWS WITH PAGINATION & FILTER SUPPORT
  async listRows(
    databaseId: string,
    opts?: {
      limit?: number;
      offset?: number;
      search?: string;
    }
  ) {
    const limit = opts?.limit ?? 50;
    const offset = opts?.offset ?? 0;

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let query = supabase
      .from('database_rows')
      .select('id, database_id, properties, position, owner_id, created_at, updated_at', { count: 'exact' })
      .eq('database_id', databaseId);

    if (user) {
      query = query.eq('owner_id', user.id);
    }

    query = query.order('position', { ascending: true }).range(offset, offset + limit - 1);

    const { data, error, count } = await query;
    if (error) {
      console.error('[DatabaseEngine] Erro ao listar linhas:', error);
      throw error;
    }

    return { rows: data || [], total: count || 0 };
  }

  // CREATE ROW WITH RETRY (3X EXPONENTIAL BACKOFF)
  async createRow(databaseId: string, properties: Record<string, any>) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('[DatabaseEngine] Sem sessão ativa');

    const payload = {
      database_id: databaseId,
      properties,
      owner_id: user.id,
      position: Date.now()
    };

    let lastError: any = null;
    for (let i = 0; i < 3; i++) {
      try {
        const { data, error } = await supabase
          .from('database_rows')
          .insert(payload)
          .select()
          .single();

        if (!error && data) {
          this.clearCache(`props_${databaseId}`);
          return data;
        }
        lastError = error;
      } catch (e) {
        lastError = e;
      }
      await new Promise((r) => setTimeout(r, 200 * (i + 1)));
    }

    console.error('[DatabaseEngine] Falha ao criar linha após 3 tentativas:', lastError);
    throw lastError;
  }

  // UPDATE ROW
  async updateRow(rowId: string, properties: Record<string, any>) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('[DatabaseEngine] Sem sessão ativa');

    const { data, error } = await supabase
      .from('database_rows')
      .update({ properties, updated_at: new Date().toISOString() })
      .eq('id', rowId)
      .eq('owner_id', user.id)
      .select()
      .single();

    if (error) {
      console.error('[DatabaseEngine] Erro ao atualizar linha:', error);
      throw error;
    }
    return data;
  }

  // DELETE ROW
  async deleteRow(rowId: string) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('[DatabaseEngine] Sem sessão ativa');

    const { error } = await supabase
      .from('database_rows')
      .delete()
      .eq('id', rowId)
      .eq('owner_id', user.id);

    if (error) {
      console.error('[DatabaseEngine] Erro ao deletar linha:', error);
      throw error;
    }
  }

  // VIEWS CRUD
  async listViews(databaseId: string) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('database_views')
      .select('*')
      .eq('database_id', databaseId)
      .order('position');

    if (error) {
      console.error('[DatabaseEngine] Erro ao listar visões:', error);
      return [];
    }
    return data || [];
  }

  async createView(databaseId: string, view: { name: string; type: string; config: any }) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('database_views')
      .insert({
        database_id: databaseId,
        name: view.name,
        type: view.type,
        config: view.config,
        owner_id: user?.id || null,
        position: Date.now()
      })
      .select()
      .single();

    if (error) {
      console.error('[DatabaseEngine] Erro ao criar visão:', error);
      throw error;
    }
    return data;
  }

  // PROPERTIES CRUD
  async createProperty(databaseId: string, prop: { name: string; type: string; options?: any }) {
    const parsed = propertySchema.safeParse(prop);
    if (!parsed.success) throw new Error('Propriedade inválida: ' + parsed.error.message);

    const supabase = createClient();
    const { data, error } = await supabase
      .from('database_properties')
      .insert({
        database_id: databaseId,
        name: prop.name,
        type: prop.type,
        options: prop.options || {},
        position: Date.now()
      })
      .select()
      .single();

    if (error) {
      console.error('[DatabaseEngine] Erro ao criar coluna:', error);
      throw error;
    }

    this.clearCache(`props_${databaseId}`);
    return data;
  }

  async updateProperty(propId: string, updates: Partial<{ name: string; type: string; options: any }>) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('database_properties')
      .update(updates)
      .eq('id', propId)
      .select()
      .single();

    if (error) {
      console.error('[DatabaseEngine] Erro ao atualizar coluna:', error);
      throw error;
    }
    return data;
  }

  async deleteProperty(propId: string, databaseId: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from('database_properties')
      .delete()
      .eq('id', propId);

    if (error) {
      console.error('[DatabaseEngine] Erro ao deletar coluna:', error);
      throw error;
    }

    this.clearCache(`props_${databaseId}`);
  }
}

export const databaseEngine = new DatabaseEngine();
