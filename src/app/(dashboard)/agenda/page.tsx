'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { CalendarSkeleton } from '@/components/ui/skeletons';

const AgendaView = dynamic(() => import('@/components/calendar/AgendaView'), {
  ssr: false,
  loading: () => <CalendarSkeleton />
});

export default function AgendaPage() {
  return <AgendaView />;
}
