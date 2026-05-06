'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  Users, 
  Zap, 
  ShieldAlert, 
  ShieldCheck 
} from 'lucide-react';
import { motion } from 'framer-motion';

interface UserStatsProps {
  total_users: number;
  active_today: number;
  pending_verification: number;
  staff_count: number;
}

export function UserStats({ total_users, active_today, pending_verification, staff_count }: UserStatsProps) {
  const t = useTranslations('Users.stats');

  const stats = [
    {
      label: t('total'),
      value: total_users,
      icon: Users,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      label: t('activeToday'),
      value: active_today,
      icon: Zap,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      label: t('pending'),
      value: pending_verification,
      icon: ShieldAlert,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
    },
    {
      label: t('staff'),
      value: staff_count,
      icon: ShieldCheck,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="relative overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition-all hover:shadow-md"
        >
          <div className="flex items-center gap-4">
            <div className={`flex size-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon className="size-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {stat.label}
              </p>
              <h3 className="text-2xl font-bold tracking-tight">
                {stat.value}
              </h3>
            </div>
          </div>
          {/* Subtle background decoration */}
          <stat.icon className={`absolute -right-4 -bottom-4 size-24 opacity-5 ${stat.color}`} />
        </motion.div>
      ))}
    </div>
  );
}
