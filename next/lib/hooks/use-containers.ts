'use client';

import { useQuery } from '@tanstack/react-query';
import type { ContainerSummary } from '@/lib/types';

export function useContainers(all = true) {
  return useQuery<ContainerSummary[]>({
    queryKey: ['containers', all],
    queryFn: async () => {
      const r = await fetch(`/api/containers?all=${all}`);
      if (!r.ok) throw new Error('Failed to fetch containers');
      return r.json();
    },
    refetchInterval: 10000,
  });
}
