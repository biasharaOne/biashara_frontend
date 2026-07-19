'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useParams } from 'next/navigation';
import LanguageSwitcher from '@/components/language-switcher';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Button } from '@/components/ui/button';
import {
  ArrowRight, Box, CreditCard, BarChart3, ChevronDown,
  Globe2, Zap, Shield, Sparkles, Globe, Users, Share2, Mail
} from 'lucide-react';
import { Footer } from '@/components/shared/footer';
import { Navbar } from '@/components/shared/navbar/navbar';

/**
 * HomePage Component
 * 
 * Premium minimalist landing page for Biashara One Admin.
 * Features:
 * - Mobile-first responsive design
 * - Outfit (Heading) & Figtree (Body) typography
 * - Dynamic theme switching (Dark/Light)
 * - Glassmorphism UI elements
 * - Fluid Framer Motion animations with Scroll Progress
 */
export default function HomePage() {
  const t = useTranslations('hero');
  const tF = useTranslations('footer');
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const handleGetStarted = () => {
    router.push('/auth/login');
  };

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
      },
    },
  };

  const sectionVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number]
      }
    }
  };

  const floatVariants = {
    initial: { y: 0 },
    animate: {
      y: [0, -10, 0],
      transition: {
        duration: 5,
        repeat: Infinity,
        ease: "easeInOut" as const
      }
    }
  };

  return (
    <>
      {/* ===== GLOBAL SCROLL PROGRESS ===== */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-[100] origin-left"
        style={{ scaleX }}
      />

      {/* Floating Bottom Left Controls: Language & Theme */}
      <div className="fixed bottom-6 left-6 z-50 flex items-center gap-3 bg-[#1a1414] dark:bg-white backdrop-blur-md p-1 rounded-full border border-border/10 shadow-lg">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>

      {/* Floating Bottom Right Control: Chat with an expert */}
      <div className="fixed bottom-6 right-6 z-50">
        <button className="relative flex items-center h-14 pl-10 pr-8 rounded-full rounded-br-lg bg-[#231d1d] text-white shadow-xl transition-all hover:scale-[1.02]">
          <div className="absolute -left-[10px] top-1/2 -translate-y-1/2">
            <div className="relative flex items-center justify-center w-5 h-5 rounded-full bg-white">
              <span className="absolute w-3.5 h-3.5 rounded-full bg-emerald-500 animate-ping opacity-60" />
              <span className="relative w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white" />
            </div>
          </div>

          <span className="text-sm font-medium tracking-tight">
            Chat with an expert.
          </span>
        </button>
      </div>

      <Navbar />

      <main className="relative flex flex-col items-center overflow-x-hidden bg-background">
        {/* ===== HERO SECTION ===== */}
        <section className="relative min-h-screen flex flex-col items-center justify-center pt-32 pb-20 px-4 sm:px-6">
          <motion.div
            className="relative z-10 flex flex-col items-center max-w-5xl w-full"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-6xl md:text-7xl lg:text-7xl text-center font-normal font-extrabold tracking-tight text-foreground text-balance leading-[1.1] mb-6"
            >
              {t('title')}
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-base sm:text-xl text-muted-foreground/80 max-w-2xl text-center leading-relaxed mb-12 px-4 font-sans"
            >
              {t('subtitle')}
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 items-center justify-center w-full mb-20 px-4"
            >
              <Button
                onClick={handleGetStarted}
                className="w-full sm:w-auto min-w-[200px] h-14 rounded-full text-lg font-bold shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 group"
              >
                {t('cta')}
                <ArrowRight className="ml-2 size-5 group-hover:translate-x-1 transition-transform" />
              </Button>

              <Button
                variant="outline"
                onClick={() => scrollTo('about')}
                className="w-full sm:w-auto min-w-[200px] h-14 rounded-full text-lg font-bold border-border/50 bg-background/50 backdrop-blur-sm font-sans"
              >
                {t('learnMore')}
              </Button>
            </motion.div>

            {/* Feature Selection Cards */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl px-4"
            >
              {[
                { id: 'inventory', icon: Box, title: t('feature1.title'), desc: t('feature1.description') },
                { id: 'sales', icon: CreditCard, title: t('feature2.title'), desc: t('feature2.description') },
                { id: 'analytics', icon: BarChart3, title: t('feature3.title'), desc: t('feature3.description') }
              ].map((feature, idx) => (
                <motion.div
                  key={feature.id}
                  variants={idx % 2 === 0 ? floatVariants : {}}
                  className="group cursor-pointer relative p-8 rounded-3xl border border-border/50 bg-card/50 backdrop-blur-xl hover:border-primary/30 transition-all duration-500 overflow-hidden"
                  onClick={() => scrollTo(feature.id)}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <feature.icon className="size-24" />
                  </div>
                  <div className="relative z-10">
                    <div className="size-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                      <feature.icon className="size-6" />
                    </div>
                    <h3 className="font-heading font-bold text-xl text-foreground mb-3">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed font-sans">{feature.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 opacity-50 cursor-pointer"
            onClick={() => scrollTo('about')}
          >
            <ChevronDown className="size-6 text-muted-foreground" />
          </motion.div>
        </section>

        {/* ===== ABOUT SECTION ===== */}
        <section id="about" className="relative w-full py-32 px-4 flex flex-col items-center border-t border-border/5 bg-background/50 backdrop-blur-sm">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={sectionVariants}
            className="max-w-4xl w-full text-center"
          >
            <div className="size-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-8 text-primary">
              <Globe2 className="size-8" />
            </div>
            <h2 className="text-3xl sm:text-5xl font-heading font-bold mb-8">{t('about.title')}</h2>
            <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed mb-6 font-sans">
              {t('about.subtitle')}
            </p>
            <p className="text-base text-muted-foreground/60 leading-relaxed max-w-2xl mx-auto font-sans">
              {t('about.description')}
            </p>

            <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-8">
              {[
                { icon: Zap, label: "Lightning Fast POS" },
                { icon: Shield, label: "Offline Resilient" },
                { icon: Box, label: "Simple Management" }
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-3">
                  <item.icon className="size-6 text-primary/60" />
                  <span className="text-sm font-bold tracking-widest uppercase text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* ===== FEATURE DETAILS: INVENTORY ===== */}
        <section id="inventory" className="w-full py-32 px-4 flex flex-col items-center">
          <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={sectionVariants}
            >
              <div className="size-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 text-primary">
                <Box className="size-6" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-heading font-bold mb-6">{t('details.inventory.title')}</h2>
              <p className="text-lg text-muted-foreground leading-relaxed font-sans mb-8">
                {t('details.inventory.description')}
              </p>
              <ul className="space-y-4">
                {['Multi-location support', 'Cloud & Local sync', 'Stock adjustments'].map(item => (
                  <li key={item} className="flex items-center gap-3 text-sm font-sans font-bold text-foreground/80">
                    <div className="size-1.5 rounded-full bg-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* MOCKUP: Inventory Dashboard */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as any }}
              className="relative p-4 rounded-3xl border border-border/50 bg-card/30 backdrop-blur-xl shadow-2xl overflow-hidden aspect-[4/3] group"
            >
              <div className="absolute inset-x-0 top-0 h-8 border-b border-border/10 flex items-center px-4 gap-1.5 bg-muted/20">
                <div className="size-2 rounded-full bg-red-400/50" />
                <div className="size-2 rounded-full bg-amber-400/50" />
                <div className="size-2 rounded-full bg-emerald-400/50" />
              </div>
              <div className="pt-10 flex flex-col gap-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-muted/10 border border-white/5 animate-pulse">
                    <div className="flex gap-4 items-center">
                      <div className="size-10 rounded-xl bg-primary/20" />
                      <div className="space-y-2">
                        <div className="w-24 h-3 bg-muted rounded" />
                        <div className="w-16 h-2 bg-muted/50 rounded" />
                      </div>
                    </div>
                    <div className="w-12 h-6 bg-primary/10 rounded-full" />
                  </div>
                ))}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent group-hover:opacity-0 transition-opacity" />
            </motion.div>
          </div>
        </section>

        {/* ===== FEATURE DETAILS: SALES ===== */}
        <section id="sales" className="w-full py-32 px-4 flex flex-col items-center bg-background/50 backdrop-blur-sm">
          <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as any }}
              className="order-2 lg:order-1 relative p-4 rounded-3xl border border-border/50 bg-card/30 backdrop-blur-xl shadow-2xl overflow-hidden aspect-[4/3]"
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="grid grid-cols-2 gap-4 w-full p-8">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-24 rounded-2xl bg-primary/5 border border-primary/10 flex flex-col justify-end p-4 gap-2">
                      <div className="w-full h-1 bg-primary/20 rounded" />
                      <div className="w-1/2 h-1 bg-primary/40 rounded" />
                    </div>
                  ))}
                </div>
              </div>
              <CreditCard className="absolute bottom-8 right-8 size-20 text-primary/5 -rotate-12" />
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={sectionVariants}
              className="order-1 lg:order-2"
            >
              <div className="size-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 text-primary">
                <CreditCard className="size-6" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-heading font-bold mb-6">{t('details.sales.title')}</h2>
              <p className="text-lg text-muted-foreground leading-relaxed font-sans mb-8">
                {t('details.sales.description')}
              </p>
              <ul className="grid grid-cols-2 gap-4">
                {['Offline capabilities', 'Barcode scanning', 'Debt tracking', 'Fast checkout'].map(item => (
                  <li key={item} className="flex items-center gap-3 text-xs font-sans font-bold text-foreground/60 uppercase tracking-widest">
                    <Sparkles className="size-3 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* ===== FEATURE DETAILS: ANALYTICS ===== */}
        <section id="analytics" className="w-full py-32 px-4 flex flex-col items-center">
          <div className="max-w-6xl w-full">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={sectionVariants}
              className="text-center mb-20"
            >
              <div className="size-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 text-primary mx-auto">
                <BarChart3 className="size-6" />
              </div>
              <h2 className="text-3xl sm:text-5xl font-heading font-bold mb-6">{t('details.analytics.title')}</h2>
              <p className="text-lg text-muted-foreground leading-relaxed font-sans max-w-2xl mx-auto">
                {t('details.analytics.description')}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
              className="w-full h-[400px] rounded-3xl border border-border/30 bg-card/20 backdrop-blur-xl relative flex items-end justify-around p-8 pt-16 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent z-0" />
              {[40, 70, 45, 90, 65, 80, 55, 75, 50, 85].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${h}%` }}
                  transition={{ delay: i * 0.05, duration: 1 }}
                  className="w-4 sm:w-8 bg-primary/40 rounded-t-lg relative z-10"
                />
              ))}
            </motion.div>
          </div>
        </section>

        {/* ===== FOOTER SECTION ===== */}
        <Footer />
      </main>
    </>
  );
}
