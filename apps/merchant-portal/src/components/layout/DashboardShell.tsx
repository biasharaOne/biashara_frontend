'use client';

import * as React from 'react';
import { 
  SidebarInset, 
  SidebarProvider, 
  SidebarTrigger 
} from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';

import { useAuth } from '@/hooks/useAuth';
import { UpgradePlanSheet } from '@/components/features/tenant/billing/UpgradePlanSheet';
import { Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

  // Extract segment name for header
  const segment = pathname.split('/').pop() || 'Dashboard';
  const title = segment.charAt(0).toUpperCase() + segment.slice(1);

  return (
    <SidebarProvider>
      <div className="relative flex min-h-svh w-full bg-background font-sans overflow-hidden">
        
        {/* Upgrade Sheet (Can be triggered from Navbar or Sidebar) */}
        <UpgradePlanSheet 
          open={showUpgrade} 
          onOpenChange={setShowUpgrade}
          currentPlanSlug="free" // TODO: Get from real tenant data
        />

        {/* Background Blobs (Premium Aesthetic) */}
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] opacity-40 dark:opacity-20" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-neutral-500/5 rounded-full blur-[120px] opacity-40 dark:opacity-10" />
        </div>

        {sidebar || <AppSidebar className="relative z-10" />}
        
        <SidebarInset className="relative z-10 flex flex-col bg-transparent h-svh overflow-hidden">
          {navbar || (
            <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-border/5 bg-background/40 px-6 backdrop-blur-xl transition-all duration-300">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="-ml-1 hover:bg-primary/5 transition-colors" />
                <div className="h-4 w-px bg-border/10 md:block hidden" />
                <motion.h2 
                  key={pathname}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-xs font-bold uppercase tracking-[0.2em] text-foreground/60 md:block hidden"
                >
                  {title}
                </motion.h2>
              </div>
              
              <div className="flex items-center gap-4">
                {isTenantOwner && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setShowUpgrade(true)}
                    className="h-8 rounded-full border-primary/20 bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-all duration-500 gap-1.5 hidden sm:flex"
                  >
                    <Zap className="size-3 fill-current" />
                    Upgrade
                  </Button>
                )}
                <div className="md:flex hidden items-center gap-2 rounded-full border border-border/10 bg-background/50 backdrop-blur-sm px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground transition-all hover:bg-background/80">
                  <div className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse" />
                  System Active
                </div>
                <ThemeToggle />
              </div>
            </header>
          )}


          <main className="flex-1 overflow-y-auto">

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 lg:p-10 max-w-7xl mx-auto w-full"
            >
              {children}
            </motion.div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
