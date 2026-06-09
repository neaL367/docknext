'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  LayoutDashboard,
  Box,
  Network,
  HardDrive,
  Play,
  Square,
  RotateCcw,
} from 'lucide-react';
import { useContainers } from '@/lib/hooks/use-containers';
import { useContainerActions } from '@/lib/hooks/use-container-actions';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { handleAction } = useContainerActions();
  const { data: containers } = useContainers(true);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigation">
          <CommandItem
            onSelect={() => {
              router.push('/');
              setOpen(false);
            }}
          >
            <LayoutDashboard className="mr-2 h-4 w-4" />
            <span>Dashboard</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              router.push('/images');
              setOpen(false);
            }}
          >
            <Box className="mr-2 h-4 w-4" />
            <span>Images</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              router.push('/networks');
              setOpen(false);
            }}
          >
            <Network className="mr-2 h-4 w-4" />
            <span>Networks</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              router.push('/volumes');
              setOpen(false);
            }}
          >
            <HardDrive className="mr-2 h-4 w-4" />
            <span>Volumes</span>
          </CommandItem>
        </CommandGroup>
        {containers && containers.length > 0 && (
          <CommandGroup heading="Containers">
            {containers.map((container) => (
              <CommandItem
                key={container.id}
                value={`${container.name} ${container.image}`}
                onSelect={() => {
                  router.push(`/containers/${container.id}`);
                  setOpen(false);
                }}
              >
                <span className="flex-1">{container.name}</span>
                <span className="text-muted-foreground text-xs mr-2">{container.image}</span>
                {container.state === 'running' && (
                  <div className="flex gap-1">
                    <button
                      className="p-1 hover:bg-muted rounded"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction(container.id, 'stop');
                        setOpen(false);
                      }}
                    >
                      <Square className="h-3 w-3" />
                    </button>
                    <button
                      className="p-1 hover:bg-muted rounded"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction(container.id, 'restart');
                        setOpen(false);
                      }}
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  </div>
                )}
                {container.state !== 'running' && (
                  <button
                    className="p-1 hover:bg-muted rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAction(container.id, 'start');
                      setOpen(false);
                    }}
                  >
                    <Play className="h-3 w-3" />
                  </button>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
