'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const loadAllData = useNotionStore((s) => s.loadAllData);

  useEffect(() => {
    let isMounted = true;

    const hydrateWorkspace = async () => {
      try {
        await loadAllData();
      } catch (err: any) {
        console.error('[DATA PROVIDER] Erro ao sincronizar com o Supabase:', err);
        toast.error('Erro ao carregar dados do servidor. Exibindo dados locais.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    hydrateWorkspace();

    return () => {
      isMounted = false;
    };
  }, [loadAllData]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-notion-bg dark:bg-notion-bgDark flex flex-col items-center justify-center space-y-4 p-4 text-center">
        <div className="p-3 bg-zinc-900 text-white dark:bg-zinc-800 rounded-xl shadow-notion flex items-center gap-3">
          <Loader2 className="animate-spin text-amber-400" size={24} />
          <span className="font-bold text-sm">Carregando seu workspace seguro...</span>
        </div>
        <p className="text-xs text-notion-muted">Sincronizando todas as anotações, finanças e reuniões com o Supabase...</p>
      </div>
    );
  }

  return <>{children}</>;
}
