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
import { Badge } from '@/components/ui/badge';
import { useNetworks } from '@/lib/hooks/use-networks';

export function NetworkTable() {
  const { data: networks, isLoading } = useNetworks();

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
              <TableHead>Scope</TableHead>
              <TableHead>Subnet</TableHead>
              <TableHead>Gateway</TableHead>
              <TableHead>Containers</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!networks?.length ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No networks found
                </TableCell>
              </TableRow>
            ) : (
              networks.map((network) => (
                <TableRow key={network.id}>
                  <TableCell className="font-medium">{network.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{network.driver}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {network.scope}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {network.subnet ?? '-'}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {network.gateway ?? '-'}
                  </TableCell>
                  <TableCell className="text-sm">
                    {network.containers.length}
                  </TableCell>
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
