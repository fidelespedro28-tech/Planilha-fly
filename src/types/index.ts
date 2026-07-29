export type PageType = 'doc' | 'database' | 'whiteboard' | 'finance' | 'meeting' | 'habits';

export interface Page {
  id: string;
  parent_id?: string | null;
  title: string;
  icon?: string;
  cover_url?: string | null;
  type: PageType;
  content?: Record<string, any>;
  is_favorite: boolean;
  is_trashed: boolean;
  position: number;
  owner_id?: string;
  created_at: string;
  updated_at: string;
  children?: Page[];
}

export type BlockType =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'to_do'
  | 'bulleted_list'
  | 'numbered_list'
  | 'toggle'
  | 'quote'
  | 'callout'
  | 'divider'
  | 'code'
  | 'image'
  | 'file'
  | 'bookmark'
  | 'table_simples';

export interface BlockContent {
  text?: string;
  checked?: boolean;
  language?: string;
  url?: string;
  caption?: string;
  isOpen?: boolean;
  children?: Block[];
  [key: string]: any;
}

export interface Block {
  id: string;
  page_id: string;
  type: BlockType;
  content: BlockContent;
  position: number;
  parent_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Database {
  id: string;
  page_id: string;
  title: string;
  description?: string;
  created_at?: string;
}

export type PropertyType =
  | 'text'
  | 'number'
  | 'select'
  | 'multi_select'
  | 'date'
  | 'checkbox'
  | 'url'
  | 'email'
  | 'phone'
  | 'person'
  | 'file'
  | 'formula'
  | 'created_time';

export interface SelectOption {
  name: string;
  color?: string;
}

export interface DatabaseProperty {
  id: string;
  database_id: string;
  name: string;
  type: PropertyType;
  options?: SelectOption[];
  position: number;
}

export interface DatabaseRow {
  id: string;
  database_id: string;
  properties: Record<string, any>;
  position: number;
  owner_id?: string;
  created_at: string;
  updated_at: string;
}

export type ViewType = 'table' | 'board' | 'calendar' | 'list' | 'gallery' | 'timeline';

export interface ViewConfig {
  filters?: Array<{ property: string; operator: string; value: any }>;
  sorts?: Array<{ property: string; direction: 'asc' | 'desc' }>;
  group_by?: string;
  visible_props?: string[];
}

export interface DatabaseView {
  id: string;
  database_id: string;
  name: string;
  type: ViewType;
  config: ViewConfig;
  position: number;
}

export interface EventItem {
  id: string;
  title: string;
  description?: string;
  start_at: string;
  end_at: string;
  all_day?: boolean;
  location?: string;
  meet_link?: string;
  page_id?: string | null;
  database_row_id?: string | null;
  owner_id?: string;
  created_at?: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  frequency: string;
  owner_id?: string;
  created_at?: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
}
