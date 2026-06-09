'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { useContainer } from '@/lib/hooks/use-container';
import { AlertTriangle, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

function stateColor(status: string) {
  switch (status) {
    case 'running':
      return 'bg-green-600';
    case 'exited':
      return 'bg-red-600';
    case 'paused':
      return 'bg-yellow-600';
    default:
      return 'bg-gray-500';
  }
}

function CollapsibleSection({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger render={<Button variant="ghost" className="flex w-full justify-between px-0 h-8" />}>
          <span className="text-sm font-medium text-muted-foreground">{title}</span>
          {open ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </CollapsibleTrigger>
      <CollapsibleContent className="pt-1">{children}</CollapsibleContent>
    </Collapsible>
  );
}

export function ContainerDetail({ id }: { id: string }) {
  const { data: container, isLoading } = useContainer(id);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="h-20 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!container) {
    return (
      <div className="text-center text-muted-foreground py-8">
        Container not found
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {container.state.error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Container Error</AlertTitle>
          <AlertDescription>
            <pre className="mt-1 font-mono text-xs whitespace-pre-wrap">{container.state.error}</pre>
          </AlertDescription>
        </Alert>
      )}

      {container.state.oomKilled && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Out of Memory</AlertTitle>
          <AlertDescription>
            This container was killed due to exceeding its memory limit.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{container.name}</CardTitle>
            <Badge className={stateColor(container.state.status)}>
              {container.state.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-muted-foreground">ID</span>
              <p className="font-mono">{container.id}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Image</span>
              <p className="font-mono">{container.image}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Created</span>
              <p>{new Date(container.created).toLocaleString()}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Restart Count</span>
              <p>{container.restartCount}</p>
            </div>
          </div>
          <Separator />
          <div>
            <span className="text-muted-foreground">Command</span>
            <pre className="mt-1 rounded bg-muted p-2 font-mono text-xs overflow-x-auto">
              {container.command.join(' ')}
            </pre>
          </div>
          <Separator />
          <CollapsibleSection title="Environment Variables">
            <div className="space-y-1">
              {container.env.map((e, i) => (
                <div key={i} className="font-mono text-xs rounded bg-muted p-1.5 truncate">
                  {e}
                </div>
              ))}
              {container.env.length === 0 && (
                <span className="text-muted-foreground text-xs">No environment variables</span>
              )}
            </div>
          </CollapsibleSection>
          <Separator />
          <CollapsibleSection title="Networks" defaultOpen>
            <div className="space-y-1">
              {Object.entries(container.networks).map(([name, net]) => (
                <div key={name} className="flex items-center gap-2">
                  <Badge variant="outline">{name}</Badge>
                  <span className="font-mono text-xs">{net.ipAddress}</span>
                </div>
              ))}
            </div>
          </CollapsibleSection>
          <Separator />
          <CollapsibleSection title={`Mounts (${container.mounts.length})`}>
            <div className="space-y-1">
              {container.mounts.map((m, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <Badge variant="outline">{m.type}</Badge>
                  <span className="font-mono truncate max-w-[200px]">{m.source}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="font-mono truncate max-w-[200px]">{m.destination}</span>
                </div>
              ))}
              {container.mounts.length === 0 && (
                <span className="text-muted-foreground text-xs">No mounts</span>
              )}
            </div>
          </CollapsibleSection>
          <Separator />
          <CollapsibleSection title={`Labels (${Object.keys(container.labels).length})`}>
            <div className="space-y-1">
              {Object.entries(container.labels).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2 text-xs">
                  <Badge variant="secondary" className="font-mono">{key}</Badge>
                  <span className="font-mono truncate max-w-[300px]">{value}</span>
                </div>
              ))}
              {Object.keys(container.labels).length === 0 && (
                <span className="text-muted-foreground text-xs">No labels</span>
              )}
            </div>
          </CollapsibleSection>
        </CardContent>
      </Card>
    </div>
  );
}
