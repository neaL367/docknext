'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const ContainerOverviewChart = dynamic(
  () => import('@/components/dashboard/container-overview-chart').then((m) => ({ default: m.ContainerOverviewChart })),
  { ssr: false }
);

const ContainerTable = dynamic(
  () => import('@/components/containers/container-table').then((m) => ({ default: m.ContainerTable })),
  { ssr: false }
);

export function DashboardClient() {
  const [autoRefresh, setAutoRefresh] = useState(true);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of all Docker containers
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="auto-refresh"
            checked={autoRefresh}
            onCheckedChange={setAutoRefresh}
          />
          <Label htmlFor="auto-refresh" className="text-sm text-muted-foreground">
            Auto-refresh
          </Label>
        </div>
      </div>

      <ContainerOverviewChart />

      <ContainerTable />
    </div>
  );
}
