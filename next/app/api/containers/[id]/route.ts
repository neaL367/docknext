import { NextRequest } from 'next/server';
import { getDockerService, validateContainerId } from '@/lib/docker';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!validateContainerId(id)) {
      return Response.json({ error: 'Invalid container ID' }, { status: 400 });
    }
    const docker = getDockerService();
    const container = await docker.inspectContainer(id);
    return Response.json(container);
  } catch (err) {
    const message = (err as Error & { statusCode?: number }).message;
    const status = (err as Error & { statusCode?: number }).statusCode;
    if (status === 404) {
      return Response.json({ error: 'Container not found' }, { status: 404 });
    }
    console.error('Failed to inspect container:', message);
    return Response.json({ error: 'Failed to inspect container' }, { status: status ?? 500 });
  }
}
