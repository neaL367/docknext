import { NextRequest } from 'next/server';
import { getDockerService, validateContainerId } from '@/lib/docker';
import { createSSEStream, sseResponse } from '@/lib/sse';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!validateContainerId(id)) {
      return Response.json({ error: 'Invalid container ID' }, { status: 400 });
    }

    const url = request.nextUrl;
    const tail = Math.min(
      Math.max(parseInt(url.searchParams.get('tail') ?? '100', 10) || 100, 1),
      10000
    );
    const sinceParam = url.searchParams.get('since');
    const since = sinceParam
      ? Math.max(parseInt(sinceParam, 10) || 0, 0)
      : undefined;

    const docker = getDockerService();
    const dockerStream = await docker.streamContainerLogs(id, { tail, since });
    return sseResponse(createSSEStream(dockerStream));
  } catch (err) {
    const message = (err as Error & { statusCode?: number }).message;
    const status = (err as Error & { statusCode?: number }).statusCode;
    if (status === 404) {
      return Response.json({ error: 'Container not found' }, { status: 404 });
    }
    console.error('Failed to stream container logs:', message);
    return Response.json({ error: 'Failed to stream logs' }, { status: status ?? 500 });
  }
}
