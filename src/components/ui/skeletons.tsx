'use client';

import React from 'react';

export function CalendarSkeleton() {
  return (
    <div className="p-4 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-8 w-32 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
        <div className="h-8 w-48 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
      </div>
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} className="h-16 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="border border-notion-border dark:border-zinc-800 rounded-xl p-4 space-y-3 bg-white dark:bg-zinc-900 animate-pulse">
      <div className="h-8 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-10 w-full bg-zinc-50 dark:bg-zinc-800/40 rounded-lg" />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="p-4 bg-white dark:bg-zinc-900 border border-notion-border dark:border-zinc-800 rounded-xl space-y-3 animate-pulse">
          <div className="h-24 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
          <div className="h-4 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded" />
          <div className="h-4 w-1/2 bg-zinc-100 dark:bg-zinc-800 rounded" />
        </div>
      ))}
    </div>
  );
}

export function EditorSkeleton() {
  return (
    <div className="space-y-4 py-6 animate-pulse">
      <div className="h-10 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
      <div className="h-4 w-full bg-zinc-100 dark:bg-zinc-800 rounded" />
      <div className="h-4 w-5/6 bg-zinc-100 dark:bg-zinc-800 rounded" />
      <div className="h-4 w-3/4 bg-zinc-100 dark:bg-zinc-800 rounded" />
    </div>
  );
}
