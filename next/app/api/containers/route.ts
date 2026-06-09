import { getDockerService } from '@/lib/docker';

export async function GET() {
  try {
    const docker = getDockerService();
    const containers = await docker.listContainers(true);
    return Response.json(containers);
  } catch (err) {
    console.error('Failed to list containers:', err);
    return Response.json(
      { error: 'Failed to list containers' },
      { status: 500 }
    );
  }
}
