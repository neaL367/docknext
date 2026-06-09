'use client';

import { useQuery } from '@tanstack/react-query';
import type { ImageSummary } from '@/lib/types';

export function useImages() {
  return useQuery<ImageSummary[]>({
    queryKey: ['images'],
    queryFn: async () => {
      const r = await fetch('/api/images');
      if (!r.ok) throw new Error('Failed to fetch images');
      return r.json();
    },
    refetchInterval: 30000,
  });
}
