'use server';

import { getDockerService, validateContainerId } from './docker';

export async function startContainerAction(id: string) {
  if (!validateContainerId(id)) throw new Error('Invalid container ID');
  const docker = getDockerService();
  await docker.startContainer(id);
}

export async function stopContainerAction(id: string, timeout = 10) {
  if (!validateContainerId(id)) throw new Error('Invalid container ID');
  const docker = getDockerService();
  await docker.stopContainer(id, timeout);
}

export async function restartContainerAction(id: string, timeout = 10) {
  if (!validateContainerId(id)) throw new Error('Invalid container ID');
  const docker = getDockerService();
  await docker.restartContainer(id, timeout);
}
