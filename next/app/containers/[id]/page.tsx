import { Suspense } from 'react';
import { ContainerDetailClient } from './container-detail-client';
import { ContainerDetailSkeleton } from './container-detail-skeleton';

export default function ContainerDetailPage() {
  return (
    <Suspense fallback={<ContainerDetailSkeleton />}>
      <ContainerDetailClient />
    </Suspense>
  );
}
