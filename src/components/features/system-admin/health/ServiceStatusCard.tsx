'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, CheckCircle, XCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface ServiceStatusCardProps {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  status: 'up' | 'down';
  index: number;
}

export function ServiceStatusCard({ id, title, description, icon: Icon, status, index }: ServiceStatusCardProps) {
  const t = useTranslations('SystemHealth');
  const isUp = status === 'up';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border bg-card p-5 shadow-sm transition-all duration-300 hover:shadow-md ${
        !isUp ? 'border-red-500/30 bg-red-500/5' : 'hover:border-border/80'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex size-10 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-sm transition-transform duration-300 group-hover:scale-110">
          <Icon className="size-5" />
        </div>
        <motion.div
          initial={false}
          animate={{ scale: [0.8, 1.1, 1] }}
          key={status}
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
            isUp
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'bg-red-500/10 text-red-600 dark:text-red-400'
          }`}
        >
          {isUp ? (
            <CheckCircle className="size-3.5" />
          ) : (
            <XCircle className="size-3.5" />
          )}
          {isUp ? t('connected') : t('disconnected')}
        </motion.div>
      </div>

      <div className="mt-6">
        <h3 className="font-semibold tracking-tight text-foreground">{title}</h3>
        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
          {description}
        </p>
      </div>
    </motion.div>
  );
}
