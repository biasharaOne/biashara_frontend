'use client';

import { motion } from 'framer-motion';
import { AuthHeader } from '@/components/shared/AuthHeader';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-background font-sans antialiased text-foreground overflow-x-hidden">
      {/* ===== MINIMALIST PREMIUM BACKGROUND ===== */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-15%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] opacity-50 dark:opacity-20" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] bg-neutral-900/10 rounded-full blur-[120px] opacity-50 dark:opacity-10" />
      </div>

      <AuthHeader />

      <main className="relative z-10 flex min-h-screen items-center justify-center px-4 py-24 sm:py-32">
        <div className="w-full max-w-[500px] space-y-10">
          {children}
          
          <footer className="pt-8 text-center bg-card/40 border border-border/50 backdrop-blur-sm p-6 rounded-[2rem] shadow-sm">
            <span className="text-[10px] text-muted-foreground font-bold tracking-[0.5em] uppercase flex items-center justify-center gap-3">
              <div className="size-1.5 rounded-full bg-emerald-500/40" />
              Biashara One Platform &bull; 2026
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}
