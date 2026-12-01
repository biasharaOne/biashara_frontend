'use client';

import * as React from 'react';
import { useRouter } from '@/i18n/routing';

export default function WarehouseStockRedirectPage() {
  const router = useRouter();

  React.useEffect(() => {
    router.replace('/dashboard/inventory/stock');
  }, [router]);

  return null;
}
