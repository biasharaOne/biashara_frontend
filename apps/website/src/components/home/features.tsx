import Image from "next/image";
import { Check, Box, ArrowRight } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { useTranslations } from "next-intl";

export function Features() {
  const t = useTranslations('features');
  return (
    <section className="w-full max-w-screen-2xl mx-auto bg-background px-6 md:px-12 lg:px-16 ">
      <div className="min-h-[72px] flex flex-col md:flex-row md:items-center px-6 md:px-10 py-4 md:py-0 bg-[#1a1414] rounded-2xl w-full gap-4 md:gap-0 mt-8">
        <div className="flex items-center">
          <span className="text-white font-normal text-2xl font-serif tracking-tight">{t('banner.company')}</span>
          <div className="hidden md:block h-6 w-px bg-white/20 mx-6" />
        </div>
        <span className="text-white/90 font-normal text-sm md:text-base leading-snug">
          {t('banner.text')}
        </span>
        <div className="flex items-center md:ml-auto mt-2 md:mt-0">
          <Link
            href={`/integrations/blog/manas-integration`}
            className="text-white hover:text-white/70 group flex items-center text-[11px] font-medium tracking-[0.2em] uppercase transition-colors"
          >
            {t('banner.readMore')} <ArrowRight className="ml-2 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      <div className="h-auto xl:min-h-[70vh] bg-[#1a1414] rounded-3xl md:rounded-[40px] mt-12 relative overflow-hidden flex flex-col justify-center px-6 md:px-16 py-20 md:py-28 lg:py-32 xl:py-22">
        {/* Subtle dot pattern background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at center, rgba(255,255,255,0.15) 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
        />

        {/* Top Content */}
        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto">
          <span className="text-white/90 font-mono text-xs md:text-xs tracking-[0.2em] uppercase mb-4">
            {t('challenge.label')}
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-4xl font-medium tracking-tight text-white mb-6 leading-[1.1]">
            {t.rich('challenge.title', {
              br: () => <br />
            })}
          </h2>
          <p className="text-white/95 text-base md:text-sm leading-relaxed max-w-3xl mt-4">
            {t('challenge.description')}
          </p>
        </div>

        {/* Bottom Stats Grid */}
        <div className="relative z-10 w-full max-w-5xl mx-auto mt-12 md:mt-20 pt-10 md:pt-10 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <span className="text-white text-4xl md:text-5xl lg:text-[2.3rem] font-medium tracking-tighter mb-2 md:mb-0">~80%</span>
            <span className="text-white/90 text-sm leading-relaxed pr-0 md:pr-4 max-w-[280px] md:max-w-none">
              {t('stats.fail')}
            </span>
          </div>
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <span className="text-white text-4xl md:text-5xl lg:text-[2.3rem] font-medium tracking-tighter mb-2 md:mb-0">+3h</span>
            <span className="text-white/90 text-sm leading-relaxed pr-0 md:pr-4 max-w-[280px] md:max-w-none">
              {t('stats.time')}
            </span>
          </div>
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <span className="text-white text-4xl md:text-5xl lg:text-[2.3rem] font-medium tracking-tighter mb-2 md:mb-0">100%</span>
            <span className="text-white/90 text-sm leading-relaxed pr-0 md:pr-4 max-w-[280px] md:max-w-none">
              {t('stats.uptime')}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-start mt-24 lg:mt-32 w-full">
        <h3 className="font-mono text-xs tracking-[0.2em] uppercase mb-12 text-muted-foreground self-start">
          {t('offer.label')}
        </h3>

        <div className="flex flex-col gap-24 lg:gap-32 w-full">
          {/* Feature 1 */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            <div className="md:col-span-5 flex flex-col justify-center items-start order-1 md:order-1">
              <h3 className="font-mono text-xs tracking-widest uppercase mb-4 text-[#2C9C67]">{t('offer.inventory.label')}</h3>
              <h4 className="text-3xl md:text-4xl font-medium tracking-tight mb-6 text-foreground">{t('offer.inventory.title')}</h4>
              <p className="text-muted-foreground text-base leading-relaxed mb-8">
                {t('offer.inventory.description')}
              </p>
              <ul className="space-y-3 font-mono text-xs text-foreground/80">
                <li className="flex items-center gap-3"><Check className="h-4 w-4 text-[#2C9C67]" /> {t('offer.inventory.bullet1')}</li>
                <li className="flex items-center gap-3"><Check className="h-4 w-4 text-[#2C9C67]" /> {t('offer.inventory.bullet2')}</li>
                <li className="flex items-center gap-3"><Check className="h-4 w-4 text-[#2C9C67]" /> {t('offer.inventory.bullet3')}</li>
              </ul>
            </div>

            <div className="md:col-span-7 flex items-center justify-center relative overflow-hidden order-2 md:order-2 w-full">
              <div className="w-full aspect-video md:aspect-[4/3] lg:h-[450px] relative bg-muted/20 rounded-2xl md:rounded-l-2xl md:rounded-r-none lg:rounded-2xl overflow-hidden group border border-border/50 shadow-sm">
                <Image src="/images/inventory.png" alt="Inventory Management" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-left grayscale-50 group-hover:grayscale-0 transition-all duration-700 ease-in-out" priority />
              </div>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            <div className="md:col-span-7 flex items-center justify-center relative overflow-hidden order-2 md:order-1 w-full">
              <div className="w-full aspect-video md:aspect-[4/3] lg:h-[450px] relative bg-muted/20 rounded-2xl md:rounded-r-2xl md:rounded-l-none lg:rounded-2xl overflow-hidden group border border-border/50 shadow-sm">
                <Image src="/images/mobile-money.png" alt="Mobile Money" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-left grayscale-50 group-hover:grayscale-0 transition-all duration-700 ease-in-out" priority />
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col justify-center items-start md:items-end text-left md:text-right order-1 md:order-2">
              <h3 className="font-mono text-xs tracking-widest uppercase mb-4 text-[#2C9C67]">{t('offer.infrastructure.label')}</h3>
              <h4 className="text-3xl md:text-4xl font-medium tracking-tight mb-6 text-foreground">{t('offer.infrastructure.title')}</h4>
              <p className="text-muted-foreground text-base leading-relaxed mb-8">
                {t('offer.infrastructure.description')}
              </p>
              <div className="w-full flex flex-row justify-start md:justify-end md:gap-24 items-end gap-8 font-mono text-xs border-t border-border pt-8">
                <div className="text-left md:text-right">
                  <span className="block text-3xl md:text-4xl font-medium tracking-tighter text-foreground mb-2">99.9%</span>
                  <span className="text-muted-foreground uppercase tracking-widest">{t('offer.infrastructure.uptime')}</span>
                </div>
                <div className="text-left md:text-right">
                  <span className="block text-3xl md:text-4xl font-medium tracking-tighter text-foreground mb-2">0ms</span>
                  <span className="text-muted-foreground uppercase tracking-widest">{t('offer.infrastructure.latency')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
