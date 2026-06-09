'use client';

import Link from 'next/link';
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
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { MoreHorizontal, Eye, Play, Square, RotateCcw, Cpu, MemoryStick } from 'lucide-react';
import { useContainers } from '@/lib/hooks/use-containers';
import { useStats } from '@/lib/hooks/use-stats';
import { useContainerActions } from '@/lib/hooks/use-container-actions';
import type { ContainerSummary } from '@/lib/types';
import { useState } from 'react';

function stateBadge(state: ContainerSummary['state']) {
  switch (state) {
    case 'running':
      return (
        <Badge variant="default" className="bg-green-600 hover:bg-green-700">
          Running
        </Badge>
      );
    case 'exited':
      return <Badge variant="destructive">Exited</Badge>;
    case 'paused':
      return (
        <Badge variant="secondary" className="bg-yellow-600/20 text-yellow-600">
          Paused
        </Badge>
      );
    case 'created':
      return <Badge variant="outline">Created</Badge>;
    case 'restarting':
      return (
        <Badge variant="secondary" className="bg-blue-600/20 text-blue-600">
          Restarting
        </Badge>
      );
    default:
      return <Badge variant="outline">{state}</Badge>;
  }
}

function formatPorts(ports: ContainerSummary['ports']) {
  if (!ports.length) return '-';
  return ports
    .filter((p) => p.publicPort)
    .map((p) => `${p.publicPort}:${p.privatePort}/${p.type}`)
    .join(', ');
}

function ContainerStatsPreview({ id }: { id: string }) {
  const { stats } = useStats(id);
  if (!stats) return <div className="text-xs text-muted-foreground">Loading...</div>;
  return (
    <div className="space-y-1 text-xs">
      <div className="flex items-center gap-2">
        <Cpu className="h-3 w-3 text-blue-500" />
        <span>CPU: {stats.cpuPercent.toFixed(1)}%</span>
      </div>
      <div className="flex items-center gap-2">
        <MemoryStick className="h-3 w-3 text-purple-500" />
        <span>RAM: {stats.memoryPercent.toFixed(1)}%</span>
      </div>
    </div>
  );
}

export function ContainerTable() {
  const { data: containers, isLoading } = useContainers(true);
  const { handleAction } = useContainerActions();
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    id: string;
    name: string;
    action: 'start' | 'stop' | 'restart';
  }>({ open: false, id: '', name: '', action: 'start' });

  const confirmAction = (id: string, name: string, action: 'start' | 'stop' | 'restart') => {
    setActionDialog({ open: true, id, name, action });
  };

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
    <>
      <div className="rounded-md border">
        <ScrollArea className="w-full">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Image</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Ports</TableHead>
                <TableHead className="w-[50px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {!containers?.length ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No containers found
                  </TableCell>
                </TableRow>
              ) : (
                containers.map((container) => (
                  <ContextMenu key={container.id}>
                    <ContextMenuTrigger render={<TableRow />}>
                        <TableCell className="font-medium">
                          {container.state === 'running' ? (
                            <HoverCard>
                              <HoverCardTrigger render={<Link href={`/containers/${container.id}`} className="hover:underline" />}>
                                {container.name}
                              </HoverCardTrigger>
                              <HoverCardContent className="w-48">
                                <ContainerStatsPreview id={container.id} />
                              </HoverCardContent>
                            </HoverCard>
                          ) : (
                            <Link href={`/containers/${container.id}`} className="hover:underline">
                              {container.name}
                            </Link>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">
                          {container.image}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {container.status}
                        </TableCell>
                        <TableCell>{stateBadge(container.state)}</TableCell>
                        <TableCell className="text-muted-foreground text-sm font-mono">
                          {formatPorts(container.ports)}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8" />}>
                              <MoreHorizontal className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem render={<Link href={`/containers/${container.id}`} />}>
                                <Eye className="mr-2 h-4 w-4" />
                                Inspect
                              </DropdownMenuItem>
                              {container.state !== 'running' && (
                                <DropdownMenuItem
                                  onClick={() => confirmAction(container.id, container.name, 'start')}
                                >
                                  <Play className="mr-2 h-4 w-4" />
                                  Start
                                </DropdownMenuItem>
                              )}
                              {container.state === 'running' && (
                                <>
                                  <DropdownMenuItem
                                    onClick={() => confirmAction(container.id, container.name, 'stop')}
                                  >
                                    <Square className="mr-2 h-4 w-4" />
                                    Stop
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => confirmAction(container.id, container.name, 'restart')}
                                  >
                                    <RotateCcw className="mr-2 h-4 w-4" />
                                    Restart
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem render={<Link href={`/containers/${container.id}`} />}>
                        <Eye className="mr-2 h-4 w-4" />
                        Inspect
                      </ContextMenuItem>
                      {container.state !== 'running' && (
                        <ContextMenuItem onClick={() => confirmAction(container.id, container.name, 'start')}>
                          <Play className="mr-2 h-4 w-4" />
                          Start
                        </ContextMenuItem>
                      )}
                      {container.state === 'running' && (
                        <>
                          <ContextMenuItem onClick={() => confirmAction(container.id, container.name, 'stop')}>
                            <Square className="mr-2 h-4 w-4" />
                            Stop
                          </ContextMenuItem>
                          <ContextMenuItem onClick={() => confirmAction(container.id, container.name, 'restart')}>
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Restart
                          </ContextMenuItem>
                        </>
                      )}
                    </ContextMenuContent>
                  </ContextMenu>
                ))
              )}
            </TableBody>
          </Table>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      <AlertDialog open={actionDialog.open} onOpenChange={(open) => setActionDialog((prev) => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionDialog.action === 'stop'
                ? 'Stop Container'
                : actionDialog.action === 'restart'
                ? 'Restart Container'
                : 'Start Container'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to {actionDialog.action}{' '}
              <span className="font-semibold text-foreground">{actionDialog.name}</span>?
              {actionDialog.action === 'stop' && ' This will interrupt any running processes.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleAction(actionDialog.id, actionDialog.action)}
              className={actionDialog.action === 'stop' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : ''}
            >
              {actionDialog.action === 'stop'
                ? 'Stop'
                : actionDialog.action === 'restart'
                ? 'Restart'
                : 'Start'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
