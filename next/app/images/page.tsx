import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { ImagesClient } from './images-client';

function ImagesSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-4 w-64" />
      </div>
      <Skeleton className="h-12 w-full" />
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}

export default function ImagesPage() {
  return (
    <Suspense fallback={<ImagesSkeleton />}>
      <ImagesClient />
    </Suspense>
  );
}
