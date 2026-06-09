'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Cpu, MemoryStick, Network, Hash } from 'lucide-react';
import { useStats } from '@/lib/hooks/use-stats';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className={`h-4 w-4 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}

export function StatsCards({ id }: { id: string }) {
  const { stats } = useStats(id);

  if (!stats) {
    return (
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 w-20 animate-pulse rounded bg-muted" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-16 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="CPU"
        value={`${stats.cpuPercent.toFixed(1)}%`}
        icon={Cpu}
        color="text-blue-500"
      />
      <StatCard
        title="Memory"
        value={`${stats.memoryPercent.toFixed(1)}%`}
        icon={MemoryStick}
        color="text-purple-500"
      />
      <StatCard
        title="Network I/O"
        value={`${formatBytes(stats.networkRxBytes)} / ${formatBytes(stats.networkTxBytes)}`}
        icon={Network}
        color="text-green-500"
      />
      <StatCard
        title="PIDs"
        value={stats.pids.toString()}
        icon={Hash}
        color="text-orange-500"
      />
    </div>
  );
}
