'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export function AuthHeader() {
  const t = useTranslations('Auth');
  const router = useRouter();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center p-6 bg-background/50 backdrop-blur-md border-b border-border/5">
      {/* Brand Logo */}
      <div className="flex items-center gap-2">
        <div className="size-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
          <span className="text-primary-foreground font-bold text-lg leading-none italic">B</span>
        </div>
        <span className="font-heading font-bold text-xl tracking-tight hidden sm:block bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
          Biashara
        </span>
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center gap-3">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="group flex items-center gap-3 text-muted-foreground hover:text-foreground transition-all duration-300 bg-transparent hover:bg-muted/30 rounded-2xl px-4 h-11"
          >
            <div className="relative flex items-center justify-center">
              <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
              <motion.div 
                layoutId="back-glow"
                className="absolute inset-0 bg-primary/20 blur-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
              {t('back')}
            </span>
          </Button>
        </motion.div>
      </div>
    </header>
  );
}
