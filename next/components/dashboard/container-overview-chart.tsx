'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Area, AreaChart, XAxis, YAxis } from 'recharts';
import { useContainerHistory, type TimeRange } from '@/lib/hooks/use-container-history';
import { useContainers } from '@/lib/hooks/use-containers';
import { cn } from '@/lib/utils';

const chartConfig = {
  running: {
    label: 'Running',
    color: 'hsl(142, 76%, 36%)',
  },
  stopped: {
    label: 'Stopped',
    color: 'hsl(0, 84%, 60%)',
  },
  paused: {
    label: 'Paused',
    color: 'hsl(48, 96%, 53%)',
  },
} satisfies ChartConfig;

const ranges: { value: TimeRange; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function ContainerOverviewChart() {
  const [timeRange, setTimeRange] = useState<TimeRange>('daily');
  const { current, getChartData } = useContainerHistory();
  const { data: containers, isError } = useContainers(true);

  const liveCurrent = useMemo(() => {
    if (current) return current;
    if (!containers) return null;
    return {
      t: 0,
      running: containers.filter((c) => c.state === 'running').length,
      stopped: containers.filter((c) => c.state === 'exited').length,
      paused: containers.filter((c) => c.state === 'paused').length,
      total: containers.length,
    };
  }, [current, containers]);

  const data = useMemo(
    () => getChartData(timeRange),
    [getChartData, timeRange]
  );

  const hasData = data.some(
    (d) => d.running > 0 || d.stopped > 0 || d.paused > 0
  );

  const displayData = useMemo(() => {
    if (hasData) return data;
    if (!liveCurrent) return [];
    // Build a single-point "live" snapshot for immediate feedback
    return [{
      time: 'Now',
      running: liveCurrent.running,
      stopped: liveCurrent.stopped,
      paused: liveCurrent.paused,
      total: liveCurrent.total,
    }];
  }, [hasData, data, liveCurrent]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <CardTitle className="text-sm font-medium">
            Container Overview
          </CardTitle>
          {liveCurrent && (
            <div className="flex items-center gap-2">
              <Badge
                variant="secondary"
                className="bg-green-600/15 text-green-600 text-xs"
              >
                {liveCurrent.running} running
              </Badge>
              <Badge
                variant="secondary"
                className="bg-red-600/15 text-red-600 text-xs"
              >
                {liveCurrent.stopped} stopped
              </Badge>
              {liveCurrent.paused > 0 && (
                <Badge
                  variant="secondary"
                  className="bg-yellow-600/15 text-yellow-600 text-xs"
                >
                  {liveCurrent.paused} paused
                </Badge>
              )}
              <Badge variant="outline" className="text-xs">
                {liveCurrent.total} total
              </Badge>
            </div>
          )}
        </div>
        <div className="flex gap-1">
          {ranges.map((r) => (
            <Button
              key={r.value}
              variant={timeRange === r.value ? 'default' : 'ghost'}
              size="sm"
              className={cn('h-7 px-2 text-xs')}
              onClick={() => setTimeRange(r.value)}
            >
              {r.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {isError ? (
          <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
            Unable to connect to Docker. Check that the Docker socket is mounted.
          </div>
        ) : !liveCurrent ? (
          <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
            Loading...
          </div>
        ) : liveCurrent.total === 0 ? (
          <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
            No containers found.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-[200px] w-full">
            <AreaChart
              data={displayData}
              margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradRunning" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={chartConfig.running.color}
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="100%"
                    stopColor={chartConfig.running.color}
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient id="gradStopped" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={chartConfig.stopped.color}
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="100%"
                    stopColor={chartConfig.stopped.color}
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient id="gradPaused" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={chartConfig.paused.color}
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="100%"
                    stopColor={chartConfig.paused.color}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={11}
                tickFormatter={(value: string) =>
                  timeRange === 'daily'
                    ? value
                    : value.split(' ')[1] ?? value
                }
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={4}
                fontSize={11}
                allowDecimals={false}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    labelFormatter={() => ''}
                  />
                }
              />
              <Area
                type="monotone"
                dataKey="running"
                stroke={chartConfig.running.color}
                fill="url(#gradRunning)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="paused"
                stroke={chartConfig.paused.color}
                fill="url(#gradPaused)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="stopped"
                stroke={chartConfig.stopped.color}
                fill="url(#gradStopped)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
