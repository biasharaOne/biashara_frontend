'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  Store, 
  CheckCircle2, 
  AlertCircle, 
  Database 
} from 'lucide-react';
import { motion } from 'framer-motion';

interface TenantStatsProps {
  total: number;
  active: number;
  suspended: number;
  storage: number; // in bytes
}

export function TenantStats({ total, active, suspended, storage }: TenantStatsProps) {
  const t = useTranslations('Tenants.stats');

  const formatStorage = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024);
    if (gb >= 1) return `${gb.toFixed(2)} GB`;
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(0)} MB`;
  };

  const stats = [
    {
      label: t('total'),
      value: total,
      icon: Store,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      label: t('active'),
      value: active,
      icon: CheckCircle2,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      label: t('suspended'),
      value: suspended,
      icon: AlertCircle,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
    },
    {
      label: t('storage'),
      value: formatStorage(storage),
      icon: Database,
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
