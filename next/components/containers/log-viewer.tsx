'use client';

import { useEffect, useRef, useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Trash2 } from 'lucide-react';
import { useLogs } from '@/lib/hooks/use-logs';

export function LogViewer({ id }: { id: string }) {
  const { logs, isConnected, clearLogs } = useLogs(id);
  const endRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium">Logs</h3>
          <Badge variant={isConnected ? 'default' : 'destructive'} className="text-xs">
            {isConnected ? 'Live' : 'Disconnected'}
          </Badge>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch
              id="auto-scroll"
              checked={autoScroll}
              onCheckedChange={setAutoScroll}
            />
            <Label htmlFor="auto-scroll" className="text-xs text-muted-foreground">
              Auto-scroll
            </Label>
          </div>
          <Button variant="ghost" size="sm" onClick={clearLogs}>
            <Trash2 className="mr-1 h-3 w-3" />
            Clear
          </Button>
        </div>
      </div>
      <ScrollArea className="h-[400px] rounded-md border bg-black/95 p-4 font-mono text-xs">
        {logs.length === 0 ? (
          <div className="text-muted-foreground">Waiting for logs...</div>
        ) : (
          logs.map((line, i) => (
            <div key={i} className="text-green-400 whitespace-pre-wrap break-all leading-relaxed">
              {line}
            </div>
          ))
        )}
        <div ref={endRef} />
      </ScrollArea>
    </div>
  );
}
