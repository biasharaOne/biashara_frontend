'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Package, 
  ShoppingCart, 
  Clock, 
  CheckCircle2, 
  ArrowUpRight, 
  ClipboardList,
  Zap
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const staffStats = [
  {
    title: 'Pending Orders',
    value: '12',
    status: 'Action Required',
    icon: ShoppingCart,
    color: 'text-amber-500',
  },
  {
    title: 'Stock Updates',
    value: '48',
    status: 'Completed',
    icon: Package,
    color: 'text-blue-500',
  },
  {
    title: 'Tasks Today',
    value: '8/10',
    status: 'Near Target',
    icon: ClipboardList,
    color: 'text-purple-500',
  },
  {
    title: 'Shift Time',
    value: '5h 20m',
    status: 'In Progress',
    icon: Clock,
    color: 'text-emerald-500',
  },
];

export default function StaffDashboardPage() {
  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-400 bg-clip-text text-transparent">
            Staff Workspace
          </h1>
          <p className="text-muted-foreground text-sm font-medium">
            Manage daily operations, track your tasks, and process customer orders.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50/50 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-emerald-600">
          <Zap className="size-3 fill-current" />
          Shift Status: Active
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {staffStats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="group relative overflow-hidden border-0 bg-white/80 backdrop-blur-sm transition-all hover:shadow-2xl hover:shadow-emerald-200/40 rounded-3xl ring-1 ring-slate-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                  {stat.title}
                </CardTitle>
                <div className={cn("flex size-8 items-center justify-center rounded-xl bg-slate-50 transition-colors group-hover:bg-emerald-600 group-hover:text-white", stat.color)}>
                  <stat.icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="text-2xl font-bold tracking-tight text-slate-900">{stat.value}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className={cn("size-1.5 rounded-full animate-pulse", stat.color.replace('text', 'bg'))} />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{stat.status}</span>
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
              <ShoppingCart className="size-4 text-emerald-500" />
              Recent Orders to Process
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-6">
              {[
                { id: '#4235', item: 'Silk Scarf', customer: 'Sarah K.', status: 'Pending' },
                { id: '#4234', item: 'Leather Belt', customer: 'James M.', status: 'Processing' },
                { id: '#4233', item: 'Cotton T-Shirt', customer: 'Emma L.', status: 'Ready' },
              ].map((order, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-100 group hover:bg-white hover:shadow-lg hover:shadow-slate-200/40 transition-all cursor-pointer">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-slate-800">{order.item}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{order.id} &bull; {order.customer}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-widest group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">{order.status}</span>
                    <ArrowUpRight className="size-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3 border-0 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl overflow-hidden relative">
          <CardHeader className="p-8 border-b border-white/5">
            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-400" />
              My Task List
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-6">
              {[
                { task: 'Inventory Audit', time: '10:00 AM', done: true },
                { task: 'Update Pricing', time: '12:30 PM', done: true },
                { task: 'Process Refunds', time: '02:00 PM', done: false },
                { task: 'Shift Handover', time: '05:00 PM', done: false },
              ].map((task, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn("size-4 rounded-md border flex items-center justify-center transition-colors", task.done ? "bg-emerald-500 border-emerald-500" : "border-white/20")}>
                      {task.done && <CheckCircle2 className="size-3 text-white" />}
                    </div>
                    <span className={cn("text-xs font-medium", task.done ? "text-white/40 line-through" : "text-white/80")}>{task.task}</span>
                  </div>
                  <span className="text-[9px] font-bold text-white/20">{task.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
