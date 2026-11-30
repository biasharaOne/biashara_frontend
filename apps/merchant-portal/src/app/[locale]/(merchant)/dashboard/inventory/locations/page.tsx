'use client';

import * as React from 'react';
import { useRouter } from '@/i18n/routing';

export default function LegacyInventoryLocationsPage() {
  const router = useRouter();

  React.useEffect(() => {
    router.replace('/dashboard/warehouse/locations');
  }, [router]);

  return (
    <div className="flex items-center justify-center h-48 text-xs text-muted-foreground">
      Redirecting to Warehouse Locations...
    </div>
  );
}
