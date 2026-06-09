'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { useVolumes } from '@/lib/hooks/use-volumes';

function formatSize(bytes?: number): string {
  if (!bytes) return '-';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

export function VolumeTable() {
  const { data: volumes, isLoading } = useVolumes();

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded bg-muted" />
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <ScrollArea className="w-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Driver</TableHead>
              <TableHead>Mountpoint</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>References</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!volumes?.length ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No volumes found
                </TableCell>
              </TableRow>
            ) : (
              volumes.map((vol) => (
                <TableRow key={vol.name}>
                  <TableCell className="font-medium font-mono text-sm">
                    {vol.name}
                  </TableCell>
                  <TableCell className="text-sm">{vol.driver}</TableCell>
                  <TableCell className="font-mono text-muted-foreground text-xs max-w-[300px] truncate">
                    {vol.mountpoint}
                  </TableCell>
                  <TableCell className="text-sm">{formatSize(vol.size)}</TableCell>
                  <TableCell className="text-sm">{vol.refCount ?? '-'}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
