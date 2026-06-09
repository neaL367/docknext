'use client';

import dynamic from 'next/dynamic';

const NetworkTableDynamic = dynamic(
  () => import('@/components/networks/network-table').then((m) => ({ default: m.NetworkTable })),
  { ssr: false }
);

export function NetworksClient() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Networks</h1>
        <p className="text-muted-foreground">Docker networks available on this host</p>
      </div>
      <NetworkTableDynamic />
    </div>
  );
}
