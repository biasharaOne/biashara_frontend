'use client';

import * as React from 'react';
import { BarChart3, ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import { usePlatformAnalytics } from '@/hooks/usePlatformAnalytics';
import { useSubscriptionStats } from '@/hooks/useSubscriptions';
import { PlatformAreaCharts } from '@/components/features/system-admin/overview/PlatformAreaCharts';

export default function SystemAdminAnalyticsPage() {
  const [days, setDays] = React.useState(30);
  const { data: stats } = useSubscriptionStats();
  const { data: analytics } = usePlatformAnalytics(days);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BarChart3}
        title="Platform Analytics"
        description="Revenue velocity, GMV trends, and merchant onboarding telemetry."
        actions={
          <Link href="/system-admin">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="size-3.5" />
              Back to Overview
            </Button>
          </Link>
        }
      />

      <PlatformAreaCharts
        analytics={analytics}
        days={days}
        onDaysChange={setDays}
        currency={stats?.revenue_currency || 'USD'}
      />
    </div>
  );
}
