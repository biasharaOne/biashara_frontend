import * as React from 'react';
import { getTranslations } from 'next-intl/server';
import { SystemHealthDashboard } from '@/components/features/system-admin/health/SystemHealthDashboard';

export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ locale: string }> 
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'SystemHealth' });

  return {
    title: `${t('title')} | Biashara One Admin`,
    description: t('description'),
  };
}

export default function SystemHealthPage() {
  return <SystemHealthDashboard />;
}
