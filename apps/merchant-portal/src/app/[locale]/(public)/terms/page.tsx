'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/routing';

export default function TermsPage() {
  const t = useTranslations('legal.terms');
  const common = useTranslations('footer');
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground font-sans">
      {/* Decorative blobs */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neutral-500/5 rounded-full blur-[120px]" />
      </div>

      <nav className="relative z-10 w-full p-6 flex items-center justify-between max-w-7xl mx-auto">
        <Link href="/" className="group flex items-center gap-2">
          <div className="size-8 bg-primary rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
            <span className="text-primary-foreground font-bold">B</span>
          </div>
          <span className="font-heading font-bold text-xl">Biashara</span>
        </Link>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="rounded-full gap-2 font-bold uppercase tracking-widest text-[10px]"
          onClick={() => router.back()}
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </nav>

      <main className="relative z-10 max-w-3xl mx-auto px-6 py-24">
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
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 w-full py-12 px-6 border-t border-border/5 text-center">
        <p className="text-xs font-bold tracking-widest uppercase text-muted-foreground">
          {common('all_rights')}
        </p>
      </footer>
    </div>
  );
}
