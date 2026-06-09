import Dockerode from 'dockerode';
import { normalizeRawStats } from './utils';
import type {
  ContainerSummary,
  ContainerDetail,
  ContainerStats,
  ImageSummary,
  NetworkSummary,
  ConnectedContainer,
  VolumeSummary,
} from './types';

class DockerService {
  private docker: Dockerode;

  constructor() {
    this.docker = new Dockerode({ socketPath: '/var/run/docker.sock' });
  }

  async listContainers(all = true): Promise<ContainerSummary[]> {
    const containers = await this.docker.listContainers({ all, size: false });
    return containers.map((c) => ({
      id: c.Id.slice(0, 12),
      name: c.Names[0]?.replace(/^\//, '') ?? 'unknown',
      image: c.Image,
      state: c.State as ContainerSummary['state'],
      status: c.Status,
      created: c.Created,
      ports: c.Ports.map((p) => ({
        ip: p.IP,
        privatePort: p.PrivatePort,
        publicPort: p.PublicPort,
        type: p.Type,
      })),
    }));
  }

  async inspectContainer(id: string): Promise<ContainerDetail> {
    const full = await this.docker.getContainer(id).inspect();
    return {
      id: full.Id.slice(0, 12),
      name: full.Name.replace(/^\//, ''),
      image: full.Config.Image,
      state: {
        status: full.State.Status as ContainerDetail['state']['status'],
        running: full.State.Running,
        paused: full.State.Paused,
        restarting: full.State.Restarting,
        oomKilled: full.State.OOMKilled ?? false,
        pid: full.State.Pid,
        exitCode: full.State.ExitCode,
        error: full.State.Error ?? '',
        startedAt: full.State.StartedAt,
        finishedAt: full.State.FinishedAt,
      },
      created: full.Created,
      command: full.Config.Cmd ?? [],
      env: full.Config.Env ?? [],
      labels: full.Config.Labels ?? {},
      ports: Object.fromEntries(
        Object.entries(full.NetworkSettings.Ports).map(([port, bindings]) => [
          port,
          (bindings ?? []).map((b: { HostIp: string; HostPort: string }) => ({
            hostIp: b.HostIp,
            hostPort: b.HostPort,
          })),
        ])
      ),
      networks: Object.fromEntries(
        Object.entries(full.NetworkSettings.Networks).map(([name, net]) => [
          name,
          { ipAddress: net.IPAddress, gateway: net.Gateway ?? '' },
        ])
      ),
      mounts: (full.Mounts ?? []).map((m) => ({
        type: m.Type,
        source: m.Source,
        destination: m.Destination,
        rw: m.RW,
      })),
      restartCount: full.RestartCount ?? 0,
    };
  }

  async startContainer(id: string): Promise<void> {
    await this.docker.getContainer(id).start();
  }

  async stopContainer(id: string, timeout = 10): Promise<void> {
    await this.docker.getContainer(id).stop({ t: timeout });
  }

  async restartContainer(id: string, timeout = 10): Promise<void> {
    await this.docker.getContainer(id).restart({ t: timeout });
  }

  async getContainerStats(id: string): Promise<ContainerStats> {
    const stats = await this.docker.getContainer(id).stats({ stream: false }) as Dockerode.ContainerStats;
    return this.normalizeStats(stats);
  }

  streamContainerStats(id: string): Promise<ReadableStream> {
    return this.docker.getContainer(id).stats({ stream: true }) as unknown as Promise<ReadableStream>;
  }

  async streamContainerLogs(
    id: string,
    options?: { tail?: number; since?: number; follow?: boolean }
  ): Promise<NodeJS.ReadableStream> {
    const follow = options?.follow ?? true;
    if (follow) {
      return this.docker.getContainer(id).logs({
        follow: true,
        stdout: true,
        stderr: true,
        tail: options?.tail ?? 100,
        since: options?.since,
        timestamps: true,
      }) as unknown as Promise<NodeJS.ReadableStream>;
    }
    return this.docker.getContainer(id).logs({
      follow: false,
      stdout: true,
      stderr: true,
      tail: options?.tail ?? 100,
      since: options?.since,
      timestamps: true,
    }) as unknown as Promise<NodeJS.ReadableStream>;
  }

  async listImages(): Promise<ImageSummary[]> {
    const images = await this.docker.listImages({ all: false });
    return images.map((img) => ({
      id: img.Id.replace('sha256:', '').slice(0, 12),
      tags: img.RepoTags ?? ['<none>:<none>'],
      size: img.Size,
      created: img.Created,
      containers: img.Containers,
    }));
  }

  async listNetworks(): Promise<NetworkSummary[]> {
    const networks = await this.docker.listNetworks();
    return Promise.all(
      networks.map(async (net) => {
        let containers: ConnectedContainer[] = [];
        if (net.Containers) {
          containers = Object.entries(net.Containers).map(([cid, c]) => ({
            id: cid.slice(0, 12),
            name: c.Name,
            ipv4Address: c.IPv4Address,
            macAddress: c.MacAddress,
          }));
        }
        return {
          id: net.Id.slice(0, 12),
          name: net.Name,
          driver: net.Driver,
          scope: net.Scope,
          subnet: net.IPAM?.Config?.[0]?.Subnet,
          gateway: net.IPAM?.Config?.[0]?.Gateway,
          containers,
          labels: net.Labels ?? {},
        };
      })
    );
  }

  async listVolumes(): Promise<VolumeSummary[]> {
    const result = await this.docker.listVolumes();
    return (result.Volumes ?? []).map((vol) => ({
      name: vol.Name,
      driver: vol.Driver,
      mountpoint: vol.Mountpoint,
      size: vol.UsageData?.Size,
      refCount: vol.UsageData?.RefCount,
      labels: vol.Labels ?? {},
    }));
  }

  private normalizeStats(raw: Dockerode.ContainerStats): ContainerStats {
    return normalizeRawStats(raw) as ContainerStats;
  }
}

let instance: DockerService | null = null;

export function getDockerService(): DockerService {
  if (!instance) {
    instance = new DockerService();
  }
  return instance;
}

export { isValidContainerId as validateContainerId } from './utils';
