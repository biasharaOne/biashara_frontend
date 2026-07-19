'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Navbar } from '@/components/shared/navbar/navbar';
import { Footer } from '@/components/shared/footer';
import { ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

interface ComingSoonProps {
  titleKey?: string;
  namespace?: string;
}

export function ComingSoon({ titleKey = 'title', namespace = 'metadata.comingSoon' }: ComingSoonProps) {
  const t = useTranslations(namespace);

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />

      <main className="flex-1 w-full flex flex-col items-center justify-center py-24 px-6 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 max-w-2xl h-[400px] bg-[#2c9b67]/10 blur-[100px] rounded-full pointer-events-none -z-10"></div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl w-full flex flex-col items-center text-center space-y-8"
        >
          <div className="w-20 h-20 bg-muted/20 border border-border/50 rounded-2xl flex items-center justify-center shadow-lg">
            <ShieldAlert className="w-10 h-10 text-[#2c9b67]" />
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tight text-foreground">
              {t(titleKey)}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto leading-relaxed">
              {t('message')}
            </p>
          </div>

          <div className="pt-8">
            <a href="/" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-8 py-2 bg-[#111111] hover:bg-black text-white">
              Back to Home
            </a>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
