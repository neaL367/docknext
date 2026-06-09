import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { ContainerStats } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function isValidContainerId(id: string): boolean {
  return /^[a-f0-9]{12,64}$/i.test(id)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeRawStats(data: any): ContainerStats | null {
  const cpuStats = data.cpu_stats
  const precpuStats = data.precpu_stats
  const memStats = data.memory_stats

  if (!cpuStats || !precpuStats || !memStats) return null

  const cpuDelta =
    cpuStats.cpu_usage.total_usage - precpuStats.cpu_usage.total_usage
  const sysDelta =
    cpuStats.system_cpu_usage - precpuStats.system_cpu_usage
  const cpuPercent =
    sysDelta > 0
      ? (cpuDelta / sysDelta) * (cpuStats.online_cpus ?? 1) * 100
      : 0

  const memUsage = memStats.usage ?? 0
  const memLimit = memStats.limit ?? 1

  const networks = (data.networks ?? {}) as Record<
    string,
    { rx_bytes?: number; tx_bytes?: number }
  >
  const netRx = Object.values(networks).reduce(
    (sum, n) => sum + (n.rx_bytes ?? 0),
    0
  )
  const netTx = Object.values(networks).reduce(
    (sum, n) => sum + (n.tx_bytes ?? 0),
    0
  )

  return {
    cpuPercent: Math.round(cpuPercent * 100) / 100,
    memoryUsage: memUsage,
    memoryLimit: memLimit,
    memoryPercent: Math.round((memUsage / memLimit) * 10000) / 100,
    networkRxBytes: netRx,
    networkTxBytes: netTx,
    blockRead:
      data.blkio_stats?.io_service_bytes_recursive?.[0]?.value ?? 0,
    blockWrite:
      data.blkio_stats?.io_service_bytes_recursive?.[1]?.value ?? 0,
    pids: data.pids_stats?.current ?? 0,
    timestamp: data.read,
  }
}
