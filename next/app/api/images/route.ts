import { getDockerService } from '@/lib/docker';

export async function GET() {
  try {
    const docker = getDockerService();
    const images = await docker.listImages();
    return Response.json(images);
  } catch (err) {
    console.error('Failed to list images:', err);
    return Response.json(
      { error: 'Failed to list images' },
      { status: 500 }
    );
  }
}
