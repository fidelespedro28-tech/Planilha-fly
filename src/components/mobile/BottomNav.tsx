'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useNotionStore } from '@/lib/store/useNotionStore';
import { Home, BookOpen, Calendar, DollarSign, Menu } from 'lucide-react';

export function BottomNav() {
  const pathname = usePathname();
  const setSidebarOpen = useNotionStore((s) => s.setSidebarOpen);

  const navItems = [
    { label: 'Início', href: '/', icon: Home },
    { label: 'Notas', href: '/notas', icon: BookOpen },
    { label: 'Agenda', href: '/agenda', icon: Calendar },
    { label: 'Finanças', href: '/financeiro', icon: DollarSign }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-notion-border dark:border-zinc-800 px-2 py-1.5 flex items-center justify-around shadow-popover">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] rounded-lg text-[10px] font-medium transition-colors ${
              isActive
                ? 'text-amber-600 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-950/40'
                : 'text-notion-muted hover:text-black dark:hover:text-white'
            }`}
          >
            <Icon size={18} />
            <span>{item.label}</span>
          </Link>
        );
      })}

      {/* Menu / Drawer Button */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="flex flex-col items-center justify-center min-w-[56px] min-h-[44px] rounded-lg text-[10px] font-medium text-notion-muted hover:text-black dark:hover:text-white transition-colors"
      >
        <Menu size={18} />
        <span>Mais</span>
      </button>
    </nav>
  );
}
