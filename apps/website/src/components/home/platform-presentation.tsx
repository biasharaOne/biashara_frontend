import React from "react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function PlatformPresentation() {
  const t = useTranslations('platformPresentation');

  return (
    <section className="w-full bg-background py-8 px-6 md:px-12 lg:px-16">
      <div className="max-w-screen-2xl mx-auto flex flex-col">
        
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          {/* Left Column: Text Content */}
          <div className="flex flex-col items-start">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-6 font-semibold">
              {t('label')}
            </span>
            <h2 className="text-xl md:text-2xl lg:text-3xl font-normal tracking-tight text-foreground mb-6 leading-[1.1] max-w-xl">
              {t('title')}
            </h2>
            <p className="text-foreground/70 text-sm md:text-base leading-relaxed max-w-md mb-8">
              {t('description')}
            </p>
            <Button className="rounded-xl bg-[#111111] hover:bg-black text-white px-8 py-6 text-xs font-mono tracking-wider uppercase asChild">
              <a href="http://localhost:3002">
                {t('cta')}
              </a>
            </Button>
          </div>

          {/* Right Column: App Preview Placeholder */}
          <div className="flex justify-center lg:justify-end w-full">
            <div className="relative w-full max-w-[480px] aspect-[4/3] bg-[#F6F5F2] rounded-[32px] overflow-hidden p-8 flex items-center justify-center border border-border/40">
            {/* Grid Background Pattern */}
            <div 
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage: `linear-gradient(to right, #E5E5E5 1px, transparent 1px), linear-gradient(to bottom, #E5E5E5 1px, transparent 1px)`,
                backgroundSize: `40px 40px`
              }}
            />

            {/* Placeholder Image container */}
            <div className="relative z-10 w-[85%] h-[80%] bg-white border border-border/40 shadow-xl rounded-xl overflow-hidden flex flex-col">
               {/* Faux header */}
               <div className="h-10 border-b border-border/40 bg-muted/10 flex items-center px-4">
                 <div className="flex gap-1.5">
                   <div className="w-2.5 h-2.5 rounded-full bg-border" />
                   <div className="w-2.5 h-2.5 rounded-full bg-border" />
                   <div className="w-2.5 h-2.5 rounded-full bg-border" />
                 </div>
               </div>
               {/* Faux content */}
               <div className="flex-1 bg-muted/5 flex items-center justify-center p-8">
                 <span className="font-mono text-muted-foreground/50 text-sm tracking-widest uppercase text-center">
                   {t('appPreview')}
                 </span>
               </div>
            </div>

            {/* Accent Green Block */}
            <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 md:bottom-8 md:right-8 lg:bottom-12 lg:right-12 w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-[#2c9b67] rounded-xl sm:rounded-2xl lg:rounded-[20px] flex items-center justify-center shadow-lg z-20 transition-all duration-300">
               {/* Dot pattern inside block (Plus shape) */}
               <div className="grid grid-cols-3 gap-1 sm:gap-1.5 lg:gap-2">
                 {[...Array(9)].map((_, i) => (
                   <div 
                     key={i} 
                     className={`w-1 h-1 sm:w-1.5 sm:h-1.5 lg:w-2 lg:h-2 rounded-full bg-black/80 ${(i === 0 || i === 2 || i === 6 || i === 8) ? 'opacity-0' : ''}`} 
                   />
                 ))}
               </div>
            </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: 4 Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 mt-20 lg:mt-10">
          
          <div className="flex flex-col">
            <h3 className="font-medium text-foreground text-base md:text-lg mb-3">{t('features.inventory.title')}</h3>
            <p className="text-sm text-foreground/70 leading-relaxed">
              {t('features.inventory.desc')}
            </p>
          </div>

          <div className="flex flex-col">
            <h3 className="font-medium text-foreground text-base md:text-lg mb-3">{t('features.billing.title')}</h3>
            <p className="text-sm text-foreground/70 leading-relaxed">
              {t('features.billing.desc')}
            </p>
          </div>

          <div className="flex flex-col">
            <h3 className="font-medium text-foreground text-base md:text-lg mb-3">{t('features.sales.title')}</h3>
            <p className="text-sm text-foreground/70 leading-relaxed">
              {t('features.sales.desc')}
            </p>
          </div>

          <div className="flex flex-col">
            <h3 className="font-medium text-foreground text-base md:text-lg mb-3">{t('features.dashboard.title')}</h3>
            <p className="text-sm text-foreground/70 leading-relaxed">
              {t('features.dashboard.desc')}
            </p>
          </div>

        </div>

        {/* Sync Offline/Online Banner */}
        <div className="relative flex items-center justify-center px-6 md:px-10 py-6 bg-[#111111] rounded-[24px] w-full mt-16 border border-white/10 shadow-xl overflow-hidden">
          {/* Subtle Glow Effect */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2/3 h-full bg-[#2c9b67]/10 blur-[50px] rounded-full pointer-events-none"></div>
          
          <div className="flex flex-col md:flex-row items-center gap-4 relative z-10">
            {/* Offline Tag */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10">
               <div className="w-1 h-1 rounded-full bg-white/50"></div>
               <span className="text-white/70 text-[10px] sm:text-xs font-mono font-normal tracking-wider">{t('sync.offline')}</span>
            </div>
            
            {/* Text Content */}
            <p className="text-white font-medium text-sm md:text-sm tracking-wide text-center">
              {t.rich('sync.text', {
                offline: (chunks) => <span className="text-white/60">{chunks}</span>,
                online: (chunks) => <span className="text-[#2c9b67]">{chunks}</span>
              })}
            </p>

            {/* Online Tag */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-[#2c9b67]/20 border border-[#2c9b67]/30">
               <div className="w-1 h-1 rounded-full bg-[#2c9b67] shadow-[0_0_8px_rgba(44,155,103,0.8)]"></div>
               <span className="text-[#2c9b67] text-[10px] sm:text-xs font-mono font-normal tracking-wider">{t('sync.online')}</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
