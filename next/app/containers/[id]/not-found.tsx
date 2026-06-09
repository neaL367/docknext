import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ContainerNotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <h2 className="text-2xl font-bold">Container Not Found</h2>
      <p className="text-muted-foreground">
        The container you are looking for does not exist or has been removed.
      </p>
      <Link href="/">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  );
}
