'use client';

import React from 'react';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { CommandPalette } from '@/components/command-palette/CommandPalette';
import { QuickCaptureModal } from '@/components/quick-capture/QuickCaptureModal';
import { EyeDetailModal } from '@/components/finance/EyeDetailModal';
import { DataProvider } from '@/components/providers/DataProvider';
import { BottomNav } from '@/components/mobile/BottomNav';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { Menu, Zap, Search } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const setSidebarOpen = useNotionStore((s) => s.setSidebarOpen);
  const setCommandPaletteOpen = useNotionStore((s) => s.setCommandPaletteOpen);
  const setQuickCaptureOpen = useNotionStore((s) => s.setQuickCaptureOpen);
  const theme = useNotionStore((s) => s.theme);

  return (
    <DataProvider>
      <div className={`min-h-screen flex text-notion-text dark:text-notion-textDark ${theme === 'dark' ? 'dark' : ''}`}>
        {/* Sidebar (Responsive Sheet / Drawer) */}
        <Sidebar />

        {/* Main Content Workspace */}
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-notion-darkBg overflow-y-auto h-screen">
          {/* Top Header Bar */}
          <header className="h-12 border-b border-notion-border dark:border-notion-borderDark px-3 md:px-4 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-notion-darkBg/80 backdrop-blur-md z-10">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 rounded hover:bg-notion-hover dark:hover:bg-notion-hoverDark text-notion-muted md:hidden"
                aria-label="Abrir Menu"
              >
                <Menu size={18} />
              </button>
              <span className="text-xs font-semibold text-notion-muted truncate max-w-[150px] sm:max-w-none">
                Crazy Style / Workspace
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCommandPaletteOpen(true)}
                className="px-2.5 py-1 rounded bg-notion-hover dark:bg-zinc-800 text-xs text-notion-muted flex items-center gap-1.5 hover:text-black dark:hover:text-white transition-colors"
              >
                <Search size={14} /> <span className="hidden sm:inline">Buscar</span> <kbd className="text-[10px] opacity-60 hidden sm:inline">Ctrl+K</kbd>
              </button>
              <button
                onClick={() => setQuickCaptureOpen(true)}
                className="p-1.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 hover:scale-105 transition-transform"
                title="Nota Rápida (C)"
              >
                <Zap size={16} />
              </button>
            </div>
          </header>

          {/* Page Container with ErrorBoundary and Mobile Safe Padding */}
          <main className="flex-1 p-3 sm:p-6 md:p-8 max-w-5xl w-full mx-auto pb-24 md:pb-8">
            <ErrorBoundary>{children}</ErrorBoundary>
          </main>
        </div>

        {/* Mobile Navigation Bar */}
        <BottomNav />

        {/* Modals & Overlays */}
        <CommandPalette />
        <QuickCaptureModal />
        <EyeDetailModal />
      </div>
    </DataProvider>
  );
}
