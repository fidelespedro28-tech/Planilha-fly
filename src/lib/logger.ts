import { toast } from 'sonner';

export const logger = {
  info: (message: string, data?: any) => {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[INFO] ${message}`, data || '');
    }
  },

  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${message}`, error || '');
  },

  cheatAttempt: (message: string, details?: any) => {
    console.warn(`[ANTI-CHEAT BLOCK] ${message}`, details || '');
    toast.error(`Ação Bloqueada (Segurança): ${message}`);
  }
};
