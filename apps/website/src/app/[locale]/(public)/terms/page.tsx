'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Scale } from 'lucide-react';
import { Navbar } from '@/components/navbar/navbar';
import { Footer } from '@/components/footer';

export default function TermsPage() {
  const t = useTranslations('legal.terms');

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />

      <main className="flex-1 w-full flex flex-col items-center">
        <div className="relative z-10 max-w-3xl mx-auto px-6 py-24 w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="size-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-8 text-primary">
            <Scale className="size-8" />
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-heading font-bold mb-4 tracking-tight">
            {t('title')}
          </h1>
          <p className="text-sm font-bold tracking-widest uppercase text-muted-foreground mb-12">
            {t('last_updated')}
          </p>

          <div className="prose prose-neutral dark:prose-invert max-w-none space-y-12">
            <p className="text-xl leading-relaxed text-muted-foreground">
              {t('intro')}
            </p>

            <section className="space-y-4">
              <h2 className="text-2xl font-heading font-bold">{t('section1.title')}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {t('section1.content')}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-heading font-bold">{t('section2.title')}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {t('section2.content')}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-heading font-bold">{t('section3.title')}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {t('section3.content')}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-heading font-bold">{t('section4.title')}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {t('section4.content')}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-heading font-bold">{t('section5.title')}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {t('section5.content')}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-heading font-bold">{t('section6.title')}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {t('section6.content')}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-heading font-bold">{t('section7.title')}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {t('section7.content')}
              </p>
            </section>
          </div>
        </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
