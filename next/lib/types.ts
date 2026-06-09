export type ContainerState = 'running' | 'exited' | 'created' | 'paused' | 'restarting';

export interface ContainerSummary {
  id: string;
  name: string;
  image: string;
  state: ContainerState;
  status: string;
  created: number;
  ports: PortMapping[];
}

export interface PortMapping {
  ip?: string;
  privatePort: number;
  publicPort?: number;
  type: string;
}

export interface ContainerDetail {
  id: string;
  name: string;
  image: string;
  state: {
    status: ContainerState;
    running: boolean;
    paused: boolean;
    restarting: boolean;
    oomKilled: boolean;
    pid: number;
    exitCode: number;
    error: string;
    startedAt: string;
    finishedAt: string;
  };
  created: string;
  command: string[];
  env: string[];
  labels: Record<string, string>;
  ports: Record<string, Array<{ hostIp: string; hostPort: string }>>;
  networks: Record<string, { ipAddress: string; gateway: string }>;
  mounts: Array<{
    type: string;
    source: string;
    destination: string;
    rw: boolean;
  }>;
  restartCount: number;
}

export interface ContainerStats {
  cpuPercent: number;
  memoryUsage: number;
  memoryLimit: number;
  memoryPercent: number;
  networkRxBytes: number;
  networkTxBytes: number;
  blockRead: number;
  blockWrite: number;
  pids: number;
  timestamp: string;
}

export interface ImageSummary {
  id: string;
  tags: string[];
  size: number;
  created: number;
  containers: number;
}

export interface NetworkSummary {
  id: string;
  name: string;
  driver: string;
  scope: string;
  subnet?: string;
  gateway?: string;
  containers: ConnectedContainer[];
  labels: Record<string, string>;
}

export interface ConnectedContainer {
  id: string;
  name: string;
  ipv4Address: string;
  macAddress: string;
}

export interface VolumeSummary {
  name: string;
  driver: string;
  mountpoint: string;
  size?: number;
  refCount?: number;
  labels: Record<string, string>;
}

export interface DockerSystemInfo {
  containerRunning: number;
  containerStopped: number;
  containerPaused: number;
  images: number;
}
