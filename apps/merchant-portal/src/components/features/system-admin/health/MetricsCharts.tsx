'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';

import { useSystemMetrics } from '@/hooks/useSystemHealth';

export function MetricsCharts() {
  const t = useTranslations('SystemHealth');
  const { data: rawData, isLoading } = useSystemMetrics();

  const data = React.useMemo(() => {
    if (!rawData) return [];
    return rawData.map((point) => {
      const date = new Date(point.time);
      return {
        ...point,
        // Format for the X-Axis (shorter)
        formattedTime: date.toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: true 
        }),
        // Format for the Tooltip (more detailed)
        fullTime: date.toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        })
      };
    });
  }, [rawData]);


  if (isLoading && data.length === 0) {
    return (
      <div className="mt-8 flex h-[400px] w-full items-center justify-center rounded-2xl border bg-card/50 shadow-sm animate-pulse">
        <p className="text-sm text-muted-foreground">Loading metrics...</p>
      </div>
    );
  }

  if (!isLoading && data.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="mt-8 rounded-2xl border bg-card p-6 shadow-sm sm:p-8"
    >
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {t('metricsTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t('description')}
          </p>
        </div>
      </div>

      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorMemory" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
            <XAxis
              dataKey="formattedTime"
              type="category"
              axisLine={false}
              tickLine={false}
              tick={(props) => (
                <text
                  x={props.x}
                  y={props.y}
                  dy={16}
                  textAnchor="middle"
                  fill="currentColor"
                  className="text-[10px] font-medium text-muted-foreground/80"
                >
                  {props.payload.value}
                </text>
              )}
              interval="preserveStartEnd"
              minTickGap={30}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={(props) => (
                <text
                  x={props.x}
                  y={props.y}
                  dx={-10}
                  textAnchor="end"
                  fill="currentColor"
                  className="text-[10px] font-medium text-muted-foreground/80"
                >
                  {props.payload.value}
                </text>
              )}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                borderRadius: '12px',
                border: '1px solid hsl(var(--border))',
                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                fontSize: '13px',
                padding: '12px'
              }}

              itemStyle={{ padding: '2px 0' }}
              labelStyle={{ fontWeight: 'bold', marginBottom: '8px', color: 'hsl(var(--foreground))' }}
              cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '4 4' }}
              labelFormatter={(value, payload) => {
                if (payload && payload.length > 0) {
                  return payload[0].payload.fullTime;
                }
                return value;
              }}
            />

            <Legend 
              verticalAlign="top" 
              height={40} 
              iconType="circle"
              formatter={(value) => <span className="text-xs font-medium text-muted-foreground mr-4">{value}</span>}
            />
            <Area
              type="monotone"
              dataKey="latency"
              name={t('latency')}
              stroke="#14b8a6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorLatency)"
              activeDot={{ r: 4, strokeWidth: 0, fill: '#14b8a6' }}
            />
            <Area
              type="monotone"
              dataKey="memory"
              name={t('memory')}
              stroke="#f59e0b"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorMemory)"
              activeDot={{ r: 4, strokeWidth: 0, fill: '#f59e0b' }}
            />
            <Area
              type="monotone"
              dataKey="cpu"
              name={t('cpu')}
              stroke="#f43f5e"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorCpu)"
              activeDot={{ r: 4, strokeWidth: 0, fill: '#f43f5e' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

