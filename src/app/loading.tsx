'use client';

import React from 'react';
import { TableSkeleton } from '@/components/ui/skeletons';

export default function Loading() {
  return (
    <div className="p-8 max-w-5xl mx-auto space-y-4 animate-pulse">
      <div className="h-8 w-64 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
      <div className="h-4 w-96 bg-zinc-100 dark:bg-zinc-800/50 rounded" />
      <TableSkeleton />
    </div>
  );
}
