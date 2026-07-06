'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ShieldCheck, 
  Server, 
  Database, 
  Globe, 
  AlertTriangle,
  Zap,
  Cpu
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const metrics = [
  {
    title: 'Global Tenants',
    value: '14',
    status: 'Healthy',
    icon: Globe,
    color: 'text-emerald-500',
  },
  {
    title: 'Total Active Users',
    value: '1.2k',
    status: 'Stable',
    icon: Server,
    color: 'text-blue-500',
  },
  {
    title: 'Database Load',
    value: '12%',
    status: 'Optimal',
    icon: Database,
    color: 'text-purple-500',
  },
  {
    title: 'API Latency',
    value: '42ms',
    status: 'Excellent',
    icon: Zap,
    color: 'text-amber-500',
  },
];

export default function AdminPage() {
  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-red-600 to-red-400 bg-clip-text text-transparent">
            Platform Oversight
          </h1>
          <p className="text-muted-foreground text-sm font-medium">
            Global system management, infrastructure health, and tenant monitoring.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-red-100 bg-red-50/50 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-red-600">
          <ShieldCheck className="size-3" />
          Security Protocol: Active
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric, i) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="group border-0 bg-white shadow-xl shadow-slate-200/40 rounded-[2rem] overflow-hidden ring-1 ring-slate-100">
              <CardHeader className="flex flex-row items-center justify-between p-6 pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  {metric.title}
                </CardTitle>
                <metric.icon className={cn("size-4 opacity-50 transition-transform group-hover:scale-110", metric.color)} />
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="text-3xl font-bold tracking-tight text-slate-900">{metric.value}</div>
                <div className="flex items-center gap-1.5 mt-2">
                  <div className={cn("size-1.5 rounded-full animate-pulse", metric.color.replace('text', 'bg'))} />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{metric.status}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-0 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.05),transparent)] pointer-events-none" />
          <CardHeader className="p-10 border-b border-white/5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-sm font-bold uppercase tracking-[0.3em]">Infrastructure Health</CardTitle>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Real-time Node Status</p>
              </div>
              <Cpu className="size-6 text-white/20" />
            </div>
          </CardHeader>
          <CardContent className="p-10">
            <div className="space-y-8">
              {[
                { node: 'EU-WEST-1 (Primary)', status: 'Online', load: '24%', ping: '12ms' },
                { node: 'US-EAST-1 (Backup)', status: 'Online', load: '12%', ping: '48ms' },
                { node: 'AF-SOUTH-1 (Edge)', status: 'Online', load: '8%', ping: '110ms' },
              ].map((node, i) => (
                <div key={i} className="flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="size-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                    <span className="text-sm font-bold tracking-wide">{node.node}</span>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] uppercase font-bold text-white/30">Load</span>
                      <span className="text-xs font-bold text-white/70">{node.load}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] uppercase font-bold text-white/30">Ping</span>
                      <span className="text-xs font-bold text-white/70">{node.ping}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-white/80 backdrop-blur-xl rounded-[2.5rem] ring-1 ring-slate-100 shadow-xl overflow-hidden">
          <CardHeader className="p-8 border-b border-slate-100">
            <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
              <AlertTriangle className="size-3 text-amber-500" />
              System Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600">Minor</span>
                <p className="text-xs font-bold text-slate-800">New tenant "Luxe Swahili" requires approval</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Info</span>
                <p className="text-xs font-bold text-slate-800">Scheduled maintenance in 48 hours</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
