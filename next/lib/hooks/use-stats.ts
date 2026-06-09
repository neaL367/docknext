'use client';

import { useState, useEffect, useRef } from 'react';
import { normalizeRawStats } from '@/lib/utils';
import type { ContainerStats } from '@/lib/types';

export function useStats(id: string | null) {
  const [stats, setStats] = useState<ContainerStats | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    let retryCount = 0;

    function connect() {
      const es = new EventSource(`/api/containers/${id}/stats`);
      esRef.current = es;
      let firstReading = true;

      es.onopen = () => {
        if (!cancelled) {
          setIsConnected(true);
          retryCount = 0;
        }
      };

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (firstReading) {
            firstReading = false;
            if (data.precpu_stats?.cpu_usage?.total_usage === 0) return;
          }
          const normalized = normalizeRawStats(data);
          if (normalized && !cancelled) setStats(normalized);
        } catch {
          // ignore parse errors
        }
      };

      es.onerror = () => {
        es.close();
        if (!cancelled) setIsConnected(false);
        if (!cancelled && retryCount < 10) {
          const delay = Math.min(1000 * Math.pow(2, retryCount), 30000);
          retryCount++;
          setTimeout(connect, delay);
        }
      };
    }

    connect();

    return () => {
      cancelled = true;
      esRef.current?.close();
      esRef.current = null;
    };
  }, [id]);

  return { stats, isConnected };
}
