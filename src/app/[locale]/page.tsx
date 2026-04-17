'use client';

import {useTranslations} from 'next-intl';
import {motion} from 'framer-motion';
import LanguageSwitcher from '@/components/language-switcher';

export default function HomePage() {
  const t = useTranslations('Hero');

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6">
      {/* Premium Gradient Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-4xl w-full">
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
           <h1 className="text-4xl text-center font-extrabold tracking-tight sm:text-7xl text-foreground text-balance">
             {t('title')}
           </h1>
        </motion.div>

        <motion.p
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
           className="mt-8 text-lg sm:text-xl text-muted-foreground max-w-2xl text-center leading-relaxed"
        >
           {t('subtitle')}
        </motion.p>

        <motion.div
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
           className="mt-12 flex flex-col sm:flex-row gap-6 items-center"
        >
           <button className="px-10 py-4 bg-primary text-primary-foreground rounded-full font-semibold shadow-[0_10px_30px_-10px_rgba(51,65,85,0.4)] hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
             {t('cta')}
           </button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-20"
        >
          <LanguageSwitcher />
        </motion.div>
      </div>
      
      {/* Minimal Footer */}
      <footer className="absolute bottom-10 text-xs text-muted-foreground tracking-widest uppercase">
        © 2026 Boutika Admin Ecosystem
      </footer>
    </main>
  );
}
