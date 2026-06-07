'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Users, Zap, ShieldAlert, ShieldCheck } from 'lucide-react';
import { MetricCard } from '@/components/shared/MetricCard';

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
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-950/30',
    },
    {
      label: t('activeToday'),
      value: active_today,
      icon: Zap,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      label: t('pending'),
      value: pending_verification,
      icon: ShieldAlert,
      color: 'text-orange-600 dark:text-orange-400',
      bg: 'bg-orange-50 dark:bg-orange-950/30',
    },
    {
      label: t('staff'),
      value: staff_count,
      icon: ShieldCheck,
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-50 dark:bg-purple-950/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, i) => (
        <MetricCard
          key={stat.label}
          icon={stat.icon}
          label={stat.label}
          value={stat.value}
          color={stat.color}
          bg={stat.bg}
          index={i}
        />
      ))}
    </div>
  );
}
