'use client';

import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  startContainerAction,
  stopContainerAction,
  restartContainerAction,
} from '@/lib/actions';

export function useContainerActions() {
  const queryClient = useQueryClient();

  const handleAction = async (
    id: string,
    action: 'start' | 'stop' | 'restart'
  ) => {
    try {
      if (action === 'start') await startContainerAction(id);
      else if (action === 'stop') await stopContainerAction(id);
      else if (action === 'restart') await restartContainerAction(id);
      queryClient.invalidateQueries({ queryKey: ['containers'] });
      queryClient.invalidateQueries({ queryKey: ['container', id] });
      toast.success(`Container ${action}ed`);
    } catch (err) {
      toast.error(
        `Failed to ${action} container: ${(err as Error).message}`
      );
    }
  };

  return { handleAction };
}
