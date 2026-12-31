'use client';

import * as React from 'react';
import * as RechartsPrimitive from 'recharts';

import { cn } from '@/lib/utils';

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
    color?: string;
  };
};

type ChartContextProps = {
  config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);
  if (!context) {
    throw new Error('useChart must be used within a <ChartContainer />');
  }
  return context;
}

function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const colorConfig = Object.entries(config).filter(([, item]) => item.color);
  if (!colorConfig.length) return null;

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
[data-chart=${id}] {
${colorConfig
  .map(([key, item]) => `  --color-${key}: ${item.color};`)
  .join('\n')}
}
        `,
      }}
    />
  );
}

const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    config: ChartConfig;
    children: React.ComponentProps<
      typeof RechartsPrimitive.ResponsiveContainer
    >['children'];
  }
>(({ id, className, children, config, ...props }, ref) => {
  const uniqueId = React.useId();
  const chartId = `chart-${id || uniqueId.replace(/:/g, '')}`;

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        ref={ref}
        className={cn(
          'flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-surface]:outline-none',
          className,
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
});
ChartContainer.displayName = 'Chart';

const ChartTooltip = RechartsPrimitive.Tooltip;

interface TooltipPayloadItem {
  name?: string;
  dataKey?: string | number;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
}

const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    active?: boolean;
    payload?: TooltipPayloadItem[];
    label?: string;
    hideLabel?: boolean;
    indicator?: 'line' | 'dot' | 'dashed';
    labelFormatter?: (label: string, payload: TooltipPayloadItem[]) => React.ReactNode;
    valueFormatter?: (value: number, name: string) => React.ReactNode;
  }
>(
  (
    {
      active,
      payload,
      className,
      hideLabel = false,
      indicator = 'dot',
      label,
      labelFormatter,
      valueFormatter,
    },
    ref,
  ) => {
    const { config } = useChart();

    if (!active || !payload?.length) {
      return null;
    }

    const formattedLabel = labelFormatter
      ? labelFormatter(String(label ?? ''), payload)
      : label;

    return (
      <div
        ref={ref}
        className={cn(
          'grid min-w-[9rem] items-start gap-1.5 rounded-lg border border-border/60 bg-background/95 px-2.5 py-1.5 text-xs shadow-xl backdrop-blur-sm',
          className,
        )}
      >
        {!hideLabel && formattedLabel ? (
          <div className="font-medium text-foreground">{formattedLabel}</div>
        ) : null}
        <div className="grid gap-1">
          {payload.map((item, index) => {
            const key = String(item.dataKey || item.name || index);
            const itemConfig = config[key];
            const indicatorColor = item.color || itemConfig?.color || 'var(--primary)';
            const numericVal = Number(item.value ?? 0);

            return (
              <div
                key={key}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      'shrink-0 rounded-[2px]',
                      indicator === 'dot' ? 'size-2' : 'h-2.5 w-1',
                    )}
                    style={{ backgroundColor: indicatorColor }}
                  />
                  <span className="text-muted-foreground">
                    {itemConfig?.label || item.name || key}
                  </span>
                </div>
                <span className="font-mono font-medium tabular-nums text-foreground">
                  {valueFormatter
                    ? valueFormatter(numericVal, key)
                    : numericVal.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);
ChartTooltipContent.displayName = 'ChartTooltipContent';

const ChartLegend = RechartsPrimitive.Legend;

const ChartLegendContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    payload?: Array<{ value?: string; dataKey?: string; color?: string }>;
  }
>(({ className, payload }, ref) => {
  const { config } = useChart();
  if (!payload?.length) return null;

  return (
    <div
      ref={ref}
      className={cn('flex items-center justify-center gap-4 pt-3 text-xs', className)}
    >
      {payload.map((item) => {
        const key = String(item.dataKey || item.value || '');
        const itemConfig = config[key];
        return (
          <div key={key} className="flex items-center gap-1.5">
            <span
              className="size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: item.color || itemConfig?.color }}
            />
            <span className="text-muted-foreground">
              {itemConfig?.label || item.value}
            </span>
          </div>
        );
      })}
    </div>
  );
});
ChartLegendContent.displayName = 'ChartLegendContent';

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
};
