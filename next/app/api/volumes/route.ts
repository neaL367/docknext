import { getDockerService } from '@/lib/docker';

export async function GET() {
  try {
    const docker = getDockerService();
    const volumes = await docker.listVolumes();
    return Response.json(volumes);
  } catch (err) {
    console.error('Failed to list volumes:', err);
    return Response.json(
      { error: 'Failed to list volumes' },
      { status: 500 }
    );
  }
}
