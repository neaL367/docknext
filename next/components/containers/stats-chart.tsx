'use client';

import { useMemo } from 'react';
import { useStatsHistory } from '@/lib/hooks/use-stats-history';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Area, AreaChart } from 'recharts';

const cpuChartConfig = {
  cpu: {
    label: 'CPU %',
    color: 'hsl(217, 91%, 60%)',
  },
} satisfies ChartConfig;

const memChartConfig = {
  mem: {
    label: 'Memory %',
    color: 'hsl(271, 91%, 65%)',
  },
} satisfies ChartConfig;

function MiniChart({
  data,
  dataKey,
  config,
  color,
}: {
  data: { value: number; time: number }[];
  dataKey: string;
  config: ChartConfig;
  color: string;
}) {
  if (data.length < 2) {
    return (
      <div className="flex items-center justify-center text-muted-foreground text-xs h-[80px]">
        Collecting data...
      </div>
    );
  }

  return (
    <ChartContainer config={config} className="h-[80px] w-full">
      <AreaChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          fill={`url(#gradient-${dataKey})`}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              hideLabel
              indicator="dot"
              formatter={(value) => [`${Number(value).toFixed(1)}%`, '']}
            />
          }
        />
      </AreaChart>
    </ChartContainer>
  );
}

export function StatsChart({ id }: { id: string }) {
  const { cpuHistory, memHistory } = useStatsHistory(id);

  const cpuData = useMemo(
    () => cpuHistory.map((value, i) => ({ value, time: i })),
    [cpuHistory]
  );
  const memData = useMemo(
    () => memHistory.map((value, i) => ({ value, time: i })),
    [memHistory]
  );

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            CPU Usage (%)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MiniChart
            data={cpuData}
            dataKey="cpu"
            config={cpuChartConfig}
            color="hsl(217, 91%, 60%)"
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Memory Usage (%)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MiniChart
            data={memData}
            dataKey="mem"
            config={memChartConfig}
            color="hsl(271, 91%, 65%)"
          />
        </CardContent>
      </Card>
    </div>
  );
}
