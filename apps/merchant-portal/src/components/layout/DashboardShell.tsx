'use client';

import * as React from 'react';
import { 
  SidebarInset, 
  SidebarProvider, 
  SidebarTrigger 
} from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { usePathname } from '@/i18n/routing';
import { useAuth } from '@/hooks/useAuth';
import { UpgradePlanSheet } from '@/components/features/tenant/billing/UpgradePlanSheet';
import { Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export function DashboardShell({ 
  children, 
  sidebar,
  navbar
}: { 
  children: React.ReactNode; 
  sidebar?: React.ReactNode; 
  navbar?: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [showUpgrade, setShowUpgrade] = React.useState(false);
  
  const isSuperuser = user?.is_superuser;
  const userRole = user?.role?.toUpperCase();
  const isAdmin = userRole === 'ADMIN';
  const isTenantOwner = !isSuperuser && !isAdmin && userRole !== 'STAFF';

  const tenantName = user?.tenant?.name || 'Store';

  // Parse path segments for clean Vercel-style breadcrumb hierarchy
  const segments = React.useMemo(() => {
    const rawSegments = pathname
      .split('/')
      .filter(Boolean)
      .filter((s) => !['en', 'fr', 'sw'].includes(s));
    
    return rawSegments.map((seg) => {
      const formatted = seg.replace(/-/g, ' ');
      return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    });
  }, [pathname]);

  const currentPage = segments[segments.length - 1] || 'Dashboard';
  const parentSegment = segments.length > 2 ? segments[segments.length - 2] : null;

  return (
    <SidebarProvider>
      <div className="relative flex min-h-svh w-full bg-background font-sans overflow-hidden">
        
        {/* Upgrade Plan Sheet */}
        <UpgradePlanSheet 
          open={showUpgrade} 
          onOpenChange={setShowUpgrade}
          currentPlanSlug="free"
        />

        {sidebar || <AppSidebar className="relative z-10" />}
        
        <SidebarInset className="relative z-10 flex flex-col bg-background h-svh overflow-hidden">
          {navbar || (
            <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-border/40 bg-background/80 px-4 md:px-6 backdrop-blur-md transition-all">
              <div className="flex items-center gap-2.5">
                <SidebarTrigger className="-ml-1 size-8 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors" />
                <Separator orientation="vertical" className="h-4 bg-border/60 hidden md:block" />
                
                {/* Vercel-style breadcrumb navigation */}
                <Breadcrumb className="hidden md:flex">
                  <BreadcrumbList className="text-xs">
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
                        {tenantName}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    
                    {parentSegment && parentSegment.toLowerCase() !== 'dashboard' && (
                      <>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                          <span className="text-muted-foreground">
                            {parentSegment}
                          </span>
                        </BreadcrumbItem>
                      </>
                    )}

                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage className="font-medium text-foreground">
                        {currentPage}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
              
              <div className="flex items-center gap-2.5">
                {isTenantOwner && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setShowUpgrade(true)}
                    className="h-8 px-3 rounded-md border-border/60 text-xs font-medium hover:bg-accent transition-colors gap-1.5 hidden sm:flex"
                  >
                    <Zap className="size-3 text-amber-500 fill-amber-500" />
                    <span>Upgrade</span>
                  </Button>
                )}
                <ThemeToggle />
              </div>
            </header>
          )}

          <main className="flex-1 overflow-y-auto">
            <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
