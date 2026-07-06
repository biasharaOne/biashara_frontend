import { getTranslations } from 'next-intl/server';
import { AuditLogsDashboard } from '@/components/features/system-admin/logs/AuditLogsDashboard';

export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ locale: string }> 
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'AuditLogs' });

  return {
    title: `${t('title')} | Biashara One Admin`,
    description: t('description'),
  };
}

export default function AuditLogsPage() {
  return <AuditLogsDashboard />;
}
