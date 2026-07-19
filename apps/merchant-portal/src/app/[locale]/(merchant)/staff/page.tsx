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
    color: 'text-foreground',
  },
  {
    title: 'Stock Updates',
    value: '48',
    status: 'Completed',
    icon: Package,
    color: 'text-foreground',
  },
  {
    title: 'Tasks Today',
    value: '8/10',
    status: 'Near Target',
    icon: ClipboardList,
    color: 'text-foreground',
  },
  {
    title: 'Shift Time',
    value: '5h 20m',
    status: 'In Progress',
    icon: Clock,
    color: 'text-primary',
  },
];

export default function StaffDashboardPage() {
  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Staff Workspace
          </h1>
          <p className="text-muted-foreground text-sm font-medium">
            Manage daily operations, track your tasks, and process customer orders.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-foreground">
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
            <Card className="group relative overflow-hidden border-0 bg-card backdrop-blur-sm transition-all hover:shadow-lg rounded-3xl ring-1 ring-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={cn("flex size-8 items-center justify-center rounded-xl bg-secondary transition-colors group-hover:bg-primary group-hover:text-primary-foreground", stat.color)}>
                  <stat.icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="text-2xl font-bold tracking-tight text-foreground">{stat.value}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className={cn("size-1.5 rounded-full animate-pulse", stat.color.replace('text', 'bg'))} />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{stat.status}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="col-span-4 border-0 bg-card shadow-lg rounded-[2.5rem] ring-1 ring-border overflow-hidden">
          <CardHeader className="p-8 border-b border-border">
            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 text-foreground">
              <ShoppingCart className="size-4 text-foreground" />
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
                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-muted/50 border border-border group hover:bg-card hover:shadow-lg transition-all cursor-pointer">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-foreground">{order.item}</span>
                    <span className="text-[10px] text-muted-foreground font-medium">{order.id} &bull; {order.customer}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-[10px] font-bold uppercase tracking-widest group-hover:bg-primary/10 group-hover:text-primary transition-colors">{order.status}</span>
                    <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3 border border-border bg-card text-card-foreground rounded-[2.5rem] shadow-lg overflow-hidden relative">
          <CardHeader className="p-8 border-b border-border">
            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <CheckCircle2 className="size-4 text-foreground" />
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
                    <div className={cn("size-4 rounded-md border flex items-center justify-center transition-colors", task.done ? "bg-primary border-primary" : "border-border")}>
                      {task.done && <CheckCircle2 className="size-3 text-primary-foreground" />}
                    </div>
                    <span className={cn("text-xs font-medium", task.done ? "text-muted-foreground line-through" : "text-foreground")}>{task.task}</span>
                  </div>
                  <span className="text-[9px] font-bold text-muted-foreground">{task.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
