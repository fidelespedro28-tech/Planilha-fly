'use client';

import React, { useEffect } from 'react';
import { useNotionStore } from '@/lib/store/useNotionStore';

export function DataProvider({ children }: { children: React.ReactNode }) {
  const loadAllData = useNotionStore((s) => s.loadAllData);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  return <>{children}</>;
}
