'use client';

import { useQuery } from '@tanstack/react-query';
import type { ContainerDetail } from '@/lib/types';

export function useContainer(id: string) {
  return useQuery<ContainerDetail>({
    queryKey: ['container', id],
    queryFn: async () => {
      const r = await fetch(`/api/containers/${id}`);
      if (!r.ok) throw new Error('Failed to fetch container');
      return r.json();
    },
  });
}
