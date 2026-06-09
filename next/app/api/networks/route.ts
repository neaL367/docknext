import { getDockerService } from '@/lib/docker';

export async function GET() {
  try {
    const docker = getDockerService();
    const networks = await docker.listNetworks();
    return Response.json(networks);
  } catch (err) {
    console.error('Failed to list networks:', err);
    return Response.json(
      { error: 'Failed to list networks' },
      { status: 500 }
    );
  }
}
