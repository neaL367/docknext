'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export function useLogs(id: string | null, options?: { tail?: number }) {
  const [logs, setLogs] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const esRef = useRef<EventSource | null>(null);
  const retryCountRef = useRef(0);
  const maxLogs = 500;

  const clearLogs = useCallback(() => setLogs([]), []);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    function connect() {
      const tail = options?.tail ?? 100;
      const es = new EventSource(
        `/api/containers/${id}/logs?tail=${tail}`
      );
      esRef.current = es;

      es.onopen = () => {
        if (!cancelled) {
          setIsConnected(true);
          retryCountRef.current = 0;
        }
      };

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const logLine =
            typeof data === 'string'
              ? data
              : data.message ?? data.log ?? JSON.stringify(data);

          if (logLine && !cancelled) {
            setLogs((prev) => {
              const next = [...prev, logLine];
              return next.length > maxLogs ? next.slice(-maxLogs) : next;
            });
          }
        } catch {
          if (event.data && !cancelled) {
            setLogs((prev) => {
              const next = [...prev, event.data];
              return next.length > maxLogs ? next.slice(-maxLogs) : next;
            });
          }
        }
      };

      es.onerror = () => {
        es.close();
        if (!cancelled) setIsConnected(false);
        if (!cancelled && retryCountRef.current < 10) {
          const delay = Math.min(1000 * Math.pow(2, retryCountRef.current), 30000);
          retryCountRef.current++;
          setTimeout(connect, delay);
        }
      };
    }

    retryCountRef.current = 0;
    connect();

    return () => {
      cancelled = true;
      esRef.current?.close();
      esRef.current = null;
    };
  }, [id, options?.tail]);

  return { logs, isConnected, clearLogs };
}
