'use client';

import { useQuery } from '@tanstack/react-query';
import type { NetworkSummary } from '@/lib/types';

export function useNetworks() {
  return useQuery<NetworkSummary[]>({
    queryKey: ['networks'],
    queryFn: async () => {
      const r = await fetch('/api/networks');
      if (!r.ok) throw new Error('Failed to fetch networks');
      return r.json();
    },
    refetchInterval: 30000,
  });
}
