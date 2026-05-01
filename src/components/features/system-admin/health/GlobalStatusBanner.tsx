'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TriangleAlert, Activity } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface GlobalStatusBannerProps {
  status: 'healthy' | 'degraded';
  isLoading: boolean;
}

export function GlobalStatusBanner({ status, isLoading }: GlobalStatusBannerProps) {
  const t = useTranslations('SystemHealth');

  const isHealthy = status === 'healthy';

  return (
    <div className="relative overflow-hidden rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
      {/* Background glow animations */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <AnimatePresence mode="wait">
          {isHealthy ? (
            <motion.div
              key="healthy-bg"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-[80px]"
            />
          ) : (
            <motion.div
              key="degraded-bg"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-red-500/10 blur-[80px]"
            />
          )}
        </AnimatePresence>
      </div>

      <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <AnimatePresence mode="wait">
            {isHealthy ? (
              <motion.div
                key="healthy-icon"
                initial={{ rotate: -90, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                exit={{ rotate: 90, scale: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 shadow-inner"
              >
                <div className="relative flex size-5 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                  <Activity className="relative size-5" />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="degraded-icon"
                initial={{ rotate: -90, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                exit={{ rotate: 90, scale: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-500 shadow-inner"
              >
                <div className="relative flex size-5 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-50" />
                  <TriangleAlert className="relative size-5" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col">
            <motion.h1
              initial={false}
              animate={{ color: isHealthy ? 'var(--foreground)' : 'var(--red-500)' }}
              className={`text-2xl font-bold tracking-tight ${!isHealthy && 'text-red-500 dark:text-red-400'}`}
            >
              {isHealthy ? t('allSystemsOperational') : t('serviceDegradation')}
            </motion.h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isHealthy ? t('platformHealthy') : t('platformDegraded')}
            </p>
          </div>
        </div>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 rounded-full border border-border/50 bg-background/50 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm"
          >
            <div className="size-2 rounded-full bg-primary/50 animate-pulse" />
            Fetching...
          </motion.div>
        )}
      </div>
    </div>
  );
}
