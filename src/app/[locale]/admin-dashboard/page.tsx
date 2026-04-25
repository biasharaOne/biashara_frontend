'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, 
  Store, 
  MessageSquare, 
  TicketCheck, 
  ArrowUpRight, 
  BarChart3,
  Activity
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const adminStats = [
  {
    title: 'Pending Approvals',
    value: '5',
    change: 'New',
    trend: 'up',
    icon: Store,
    color: 'text-amber-500',
  },
  {
    title: 'Active Tenants',
    value: '142',
    change: '+12',
    trend: 'up',
    icon: Users,
    color: 'text-blue-500',
  },
  {
    title: 'Support Tickets',
    value: '8',
    change: '-2',
    trend: 'down',
    icon: MessageSquare,
    color: 'text-red-500',
  },
  {
    title: 'System Revenue',
    value: '$42,350',
    change: '+8%',
    trend: 'up',
    icon: BarChart3,
    color: 'text-emerald-500',
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-400 bg-clip-text text-transparent">
            Admin Console
          </h1>
          <p className="text-muted-foreground text-sm font-medium">
            Manage ecosystem growth, tenant applications, and platform support.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/50 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-blue-600">
          <TicketCheck className="size-3" />
          Management Mode
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {adminStats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="group relative overflow-hidden border-0 bg-white/80 backdrop-blur-sm transition-all hover:shadow-2xl hover:shadow-blue-200/40 rounded-3xl ring-1 ring-slate-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                  {stat.title}
                </CardTitle>
                <div className={cn("flex size-8 items-center justify-center rounded-xl bg-slate-50 transition-colors group-hover:bg-blue-600 group-hover:text-white", stat.color)}>
                  <stat.icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="text-2xl font-bold tracking-tight text-slate-900">{stat.value}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className={cn(
                    "flex items-center gap-0.5 text-[10px] font-bold rounded-full px-1.5 py-0.5",
                    stat.trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                  )}>
                    {stat.change}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">status check</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="col-span-4 border-0 bg-white shadow-xl shadow-slate-200/30 rounded-[2.5rem] ring-1 ring-slate-100 overflow-hidden">
          <CardHeader className="p-8 border-b border-slate-50">
            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <Store className="size-4 text-blue-500" />
              Tenant Requests
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-6">
              {[
                { name: 'Afro Styles', subdomain: 'afro-styles', date: '2h ago', status: 'Pending' },
                { name: 'Safari Gear', subdomain: 'safari-gear', date: '5h ago', status: 'Reviewing' },
                { name: 'Urban Kin', subdomain: 'urban-kin', date: '1d ago', status: 'Pending' },
              ].map((request, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-100 group hover:bg-white hover:shadow-lg hover:shadow-slate-200/40 transition-all cursor-pointer">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-slate-800">{request.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{request.subdomain}.boutika.io</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{request.date}</span>
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-widest">{request.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3 border-0 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl overflow-hidden relative">
          <CardHeader className="p-8 border-b border-white/5">
            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <Activity className="size-4 text-blue-400" />
              Platform Pulse
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[250px] flex items-end justify-between gap-2">
              {[30, 45, 60, 40, 80, 55, 70].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ delay: i * 0.1, duration: 1 }}
                  className="w-full bg-blue-500/40 rounded-t-lg"
                />
              ))}
            </div>
            <div className="mt-6 pt-6 border-t border-white/5 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-white/40">
              <span>System Integrity</span>
              <span className="text-emerald-400">99.9% Uptime</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
