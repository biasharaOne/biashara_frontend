import { Metadata } from 'next';
import { TenantsDashboard } from '@/components/features/system-admin/tenants/TenantsDashboard';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Tenants' });

  return {
    title: t('title'),
    description: t('description'),
  };
}

export default function TenantsPage() {
  return <TenantsDashboard />;
}
