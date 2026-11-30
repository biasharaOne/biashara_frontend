'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, 
  Users, 
  Package, 
  ShoppingCart, 
  ArrowUpRight, 
  ArrowDownRight 
} from 'lucide-react';
import { cn } from '@/lib/utils';

const stats = [
  {
    title: 'Total Revenue',
    value: '$12,450.00',
    change: '+12.5%',
    trend: 'up',
    icon: TrendingUp,
  },
  {
    title: 'Active Users',
    value: '24',
    change: '+2.1%',
    trend: 'up',
    icon: Users,
  },
  {
    title: 'Total Products',
    value: '148',
    change: '-0.4%',
    trend: 'down',
    icon: Package,
  },
  {
    title: 'Sales Volume',
    value: '+82',
    change: '+18.2%',
    trend: 'up',
    icon: ShoppingCart,
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Minimalist Vercel-style page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Overview
          </h1>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="rounded-lg border border-border/60 bg-card p-4 shadow-none">
            <CardHeader className="flex flex-row items-center justify-between p-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-2xl font-semibold tracking-tight text-foreground">{stat.value}</div>
              <div className="flex items-center gap-1.5 mt-1">
                <span className={cn(
                  "flex items-center gap-0.5 text-[11px] font-medium",
                  stat.trend === 'up' ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                )}>
                  {stat.trend === 'up' ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                  {stat.change}
                </span>
                <span className="text-[11px] text-muted-foreground">vs last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts & Activity */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 rounded-lg border border-border/60 bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between px-4 py-3 border-b border-border/40">
            <div>
              <CardTitle className="text-xs font-medium text-foreground">Revenue Analytics</CardTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">January – June 2026</p>
            </div>
          </CardHeader>
          <CardContent className="h-[280px] flex items-center justify-center p-4">
            <div className="grid grid-cols-6 items-end gap-3 w-full h-[180px]">
              {[60, 80, 40, 95, 70, 85].map((h, i) => (
                <div 
                  key={i}
                  className="relative group w-full bg-muted/40 rounded-md overflow-hidden hover:bg-primary/20 transition-colors"
                  style={{ height: `${h}%` }}
                >
                  <div 
                    className="absolute bottom-0 w-full bg-primary/60 group-hover:bg-primary rounded-b-md" 
                    style={{ height: '35%' }}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3 rounded-lg border border-border/60 bg-card shadow-none">
          <CardHeader className="px-4 py-3 border-b border-border/40">
            <CardTitle className="text-xs font-medium text-foreground">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {[
              { user: 'Sarah K.', action: 'created product "Silk Scarf"', time: '2m ago' },
              { user: 'James M.', action: 'processed order #4235', time: '15m ago' },
              { user: 'System', action: 'daily backup completed', time: '1h ago' },
              { user: 'Emma L.', action: 'registered as staff', time: '3h ago' },
            ].map((activity) => (
              <div key={activity.time} className="flex gap-3 items-center">
                <div className="size-6 rounded bg-muted/60 flex items-center justify-center text-[10px] font-semibold text-foreground shrink-0">
                  {activity.user.charAt(0)}
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-medium text-foreground truncate">{activity.user}</span>
                  <span className="text-[11px] text-muted-foreground truncate">{activity.action}</span>
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0">{activity.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
