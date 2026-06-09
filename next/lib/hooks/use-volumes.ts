'use client';

import { useQuery } from '@tanstack/react-query';
import type { VolumeSummary } from '@/lib/types';

export function useVolumes() {
  return useQuery<VolumeSummary[]>({
    queryKey: ['volumes'],
    queryFn: async () => {
      const r = await fetch('/api/volumes');
      if (!r.ok) throw new Error('Failed to fetch volumes');
      return r.json();
    },
    refetchInterval: 30000,
  });
}
