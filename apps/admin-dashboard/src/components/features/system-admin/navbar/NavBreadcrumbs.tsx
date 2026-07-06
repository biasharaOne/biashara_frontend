'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export function NavBreadcrumbs() {
  const pathname = usePathname();
  const t = useTranslations('SystemAdminSidebar');

  // usePathname from next-intl automatically strips the locale prefix
  // e.g., /en/system-admin/settings -> /system-admin/settings
  const segments = pathname.split('/').filter(Boolean);

  // If we are exactly on the dashboard root (/system-admin)
  // we don't necessarily need breadcrumbs, or we can just show "Dashboard"
  if (segments.length <= 1) return null;

  return (
    <Breadcrumb className="hidden md:flex">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/system-admin" />}>
            {t('dashboard')}
          </BreadcrumbLink>
        </BreadcrumbItem>
        
        {segments.map((segment, index) => {
          // Skip the first 'system-admin' segment since it's the root BreadcrumbLink above
          if (index === 0 && segment === 'system-admin') return null;

          const isLast = index === segments.length - 1;
          const url = `/${segments.slice(0, index + 1).join('/')}`;
          const title = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');

          return (
            <React.Fragment key={url}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{title}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={url as any} />}>
                    {title}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
