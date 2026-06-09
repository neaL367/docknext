'use client';

import dynamic from 'next/dynamic';

const ImageTableDynamic = dynamic(
  () => import('@/components/images/image-table').then((m) => ({ default: m.ImageTable })),
  { ssr: false }
);

export function ImagesClient() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Images</h1>
        <p className="text-muted-foreground">Docker images available on this host</p>
      </div>
      <ImageTableDynamic />
    </div>
  );
}
