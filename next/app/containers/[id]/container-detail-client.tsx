'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, Play, Square, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import { ContainerDetail } from '@/components/containers/container-detail';
import { LogViewer } from '@/components/containers/log-viewer';
import dynamic from 'next/dynamic';
import { useContainerActions } from '@/lib/hooks/use-container-actions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatsCards } from '@/components/containers/stats-cards';

const StatsChart = dynamic(
  () => import('@/components/containers/stats-chart').then((m) => ({ default: m.StatsChart })),
  { ssr: false }
);

export function ContainerDetailClient() {
  const params = useParams();
  const id = params.id as string;
  const { handleAction } = useContainerActions();
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    action: 'start' | 'stop' | 'restart';
  }>({ open: false, action: 'start' });

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Container Detail</h1>
            <p className="text-muted-foreground font-mono text-sm">{id}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActionDialog({ open: true, action: 'start' })}
          >
            <Play className="mr-1 h-3 w-3" />
            Start
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActionDialog({ open: true, action: 'stop' })}
          >
            <Square className="mr-1 h-3 w-3" />
            Stop
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActionDialog({ open: true, action: 'restart' })}
          >
            <RotateCcw className="mr-1 h-3 w-3" />
            Restart
          </Button>
        </div>
      </div>

      <StatsCards id={id} />
      <StatsChart id={id} />

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Info</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>
        <TabsContent value="info" className="mt-4">
          <ContainerDetail id={id} />
        </TabsContent>
        <TabsContent value="logs" className="mt-4">
          <LogViewer id={id} />
        </TabsContent>
      </Tabs>

      <AlertDialog open={actionDialog.open} onOpenChange={(open) => setActionDialog((prev) => ({ open, action: prev.action }))}>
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
              Are you sure you want to {actionDialog.action} this container?
              {actionDialog.action === 'stop' && ' This will interrupt any running processes.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleAction(id, actionDialog.action)}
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
    </div>
  );
}
