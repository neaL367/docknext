'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useContainers } from './use-containers';

const STORAGE_KEY = 'docknext:container-history';
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

interface ContainerSnapshot {
  t: number;
  running: number;
  stopped: number;
  paused: number;
  total: number;
}

export interface ChartPoint {
  time: string;
  running: number;
  stopped: number;
  paused: number;
  total: number;
}

function loadSnapshots(): ContainerSnapshot[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSnapshots(snapshots: ContainerSnapshot[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshots));
  } catch {
    const pruned = snapshots.slice(-Math.floor(snapshots.length / 2));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pruned));
    } catch {
      // give up silently
    }
  }
}

function pruneSnapshots(snapshots: ContainerSnapshot[]): ContainerSnapshot[] {
  const cutoff = Date.now() - MAX_AGE_MS;
  return snapshots.filter((s) => s.t > cutoff);
}

function formatHour(ts: number): string {
  return new Date(ts).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDay(ts: number): string {
  return new Date(ts).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });
}

function aggregate(
  snapshots: ContainerSnapshot[],
  bucketMs: number,
  formatter: (ts: number) => string,
  count: number
): ChartPoint[] {
  if (snapshots.length === 0) return [];

  const now = Date.now();
  const start = now - count * bucketMs;
  const buckets = new Map<number, ContainerSnapshot[]>();

  for (const s of snapshots) {
    if (s.t < start) continue;
    const key = Math.floor(s.t / bucketMs) * bucketMs;
    const arr = buckets.get(key) ?? [];
    arr.push(s);
    buckets.set(key, arr);
  }

  const points: ChartPoint[] = [];
  for (let i = 0; i < count; i++) {
    const bucketStart = start + i * bucketMs;
    const key = Math.floor(bucketStart / bucketMs) * bucketMs;
    const bs = buckets.get(key);

    if (bs && bs.length > 0) {
      const len = bs.length;
      points.push({
        time: formatter(bucketStart + bucketMs / 2),
        running: Math.round(
          bs.reduce((s, x) => s + x.running, 0) / len
        ),
        stopped: Math.round(
          bs.reduce((s, x) => s + x.stopped, 0) / len
        ),
        paused: Math.round(
          bs.reduce((s, x) => s + x.paused, 0) / len
        ),
        total: Math.round(bs.reduce((s, x) => s + x.total, 0) / len),
      });
    } else {
      points.push({
        time: formatter(bucketStart + bucketMs / 2),
        running: 0,
        stopped: 0,
        paused: 0,
        total: 0,
      });
    }
  }

  return points;
}

export type TimeRange = 'daily' | 'weekly' | 'monthly';

export function useContainerHistory() {
  const [snapshots, setSnapshots] = useState<ContainerSnapshot[]>(() =>
    pruneSnapshots(loadSnapshots())
  );
  const { data: containers } = useContainers(true);
  const lastSnapshotTimeRef = useRef(0);

  useEffect(() => {
    if (!containers) return;

    const running = containers.filter((c) => c.state === 'running').length;
    const stopped = containers.filter((c) => c.state === 'exited').length;
    const paused = containers.filter((c) => c.state === 'paused').length;

    const now = Date.now();
    if (now - lastSnapshotTimeRef.current < 30_000) return;
    lastSnapshotTimeRef.current = now;

    const snapshot: ContainerSnapshot = {
      t: now,
      running,
      stopped,
      paused,
      total: containers.length,
    };

    setSnapshots((prev) => {
      const next = pruneSnapshots([...prev, snapshot]);
      saveSnapshots(next);
      return next;
    });
  }, [containers]);

  const getChartData = useCallback(
    (range: TimeRange): ChartPoint[] => {
      switch (range) {
        case 'daily':
          return aggregate(snapshots, 60 * 60 * 1000, formatHour, 24);
        case 'weekly':
          return aggregate(snapshots, 24 * 60 * 60 * 1000, formatDay, 7);
        case 'monthly':
          return aggregate(snapshots, 24 * 60 * 60 * 1000, formatDay, 30);
      }
    },
    [snapshots]
  );

  const current =
    snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;

  return { snapshots, current, getChartData };
}
