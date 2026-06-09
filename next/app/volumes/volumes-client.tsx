'use client';

import dynamic from 'next/dynamic';

const VolumeTableDynamic = dynamic(
  () => import('@/components/volumes/volume-table').then((m) => ({ default: m.VolumeTable })),
  { ssr: false }
);

export function VolumesClient() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Volumes</h1>
        <p className="text-muted-foreground">Docker volumes available on this host</p>
      </div>
      <VolumeTableDynamic />
    </div>
  );
}
