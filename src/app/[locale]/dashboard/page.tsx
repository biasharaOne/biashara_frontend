'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, 
  Users, 
  Package, 
  ShoppingCart, 
  ArrowUpRight, 
  ArrowDownRight,
  Activity
} from 'lucide-react';
import { motion } from 'framer-motion';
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
  const t = useTranslations('hero');

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/50 bg-clip-text text-transparent">
            Business Overview
          </h1>
          <p className="text-muted-foreground text-sm font-medium">
            Real-time analytics and performance metrics for your ecosystem.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-border/50 bg-secondary/30 px-4 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <Activity className="size-3 text-emerald-500 animate-pulse" />
          System Health: Optimal
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="group relative overflow-hidden border-0 bg-white/50 backdrop-blur-sm transition-all hover:shadow-2xl hover:shadow-slate-200/50 rounded-3xl ring-1 ring-slate-200/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                  {stat.title}
                </CardTitle>
                <div className="flex size-8 items-center justify-center rounded-xl bg-secondary/50 text-foreground/70 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <stat.icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold tracking-tight text-slate-900">{stat.value}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className={cn(
                    "flex items-center gap-0.5 text-[10px] font-bold rounded-full px-1.5 py-0.5",
                    stat.trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                  )}>
                    {stat.trend === 'up' ? <ArrowUpRight className="size-2.5" /> : <ArrowDownRight className="size-2.5" />}
                    {stat.change}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">vs last month</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 border-0 bg-white/50 backdrop-blur-sm rounded-[2.5rem] ring-1 ring-slate-200/50 shadow-xl shadow-slate-200/30 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between p-8 border-b border-border/50">
            <div className="space-y-1">
              <CardTitle className="text-sm font-bold uppercase tracking-widest">Revenue Analytics</CardTitle>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">January - June 2026</p>
            </div>
          </CardHeader>
          <CardContent className="h-[350px] flex items-center justify-center p-8">
            <div className="grid grid-cols-6 items-end gap-3 w-full h-[200px]">
              {[60, 80, 40, 95, 70, 85].map((h, i) => (
                <motion.div 
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ delay: i * 0.1 + 0.5, duration: 1 }}
                  className="relative group w-full bg-slate-100 rounded-2xl overflow-hidden hover:bg-primary/10 transition-colors"
                >
                  <motion.div 
                    className="absolute bottom-0 w-full bg-slate-200 group-hover:bg-primary/40 rounded-t-2xl" 
                    style={{ height: '30%' }}
                  />
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3 border-0 bg-white/50 backdrop-blur-sm rounded-[2.5rem] ring-1 ring-slate-200/50 shadow-xl shadow-slate-200/30 overflow-hidden">
          <CardHeader className="p-8 border-b border-border/50">
            <CardTitle className="text-sm font-bold uppercase tracking-widest">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            {[
              { user: 'Sarah K.', action: 'created product "Silk Scarf"', time: '2m ago' },
              { user: 'James M.', action: 'processed order #4235', time: '15m ago' },
              { user: 'System', action: 'daily backup completed', time: '1h ago' },
              { user: 'Emma L.', action: 'registered as staff', time: '3h ago' },
            ].map((activity, i) => (
              <div key={activity.time} className="flex gap-4 items-start">
                <div className="size-8 rounded-xl bg-secondary/50 flex items-center justify-center text-[10px] font-bold">
                  {activity.user.charAt(0)}
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold text-slate-800">{activity.user}</span>
                  <span className="text-[11px] text-slate-500 font-medium">{activity.action}</span>
                  <span className="text-[9px] text-slate-300 font-bold uppercase tracking-tighter mt-1">{activity.time}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
