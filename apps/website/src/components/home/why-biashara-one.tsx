import React from "react";
import { ShieldCheck, Headphones } from "lucide-react";
import { useTranslations } from "next-intl";

export function WhyBiasharaOne() {
  const t = useTranslations('whyBiasharaOne');
  return (
    <section className="w-full bg-background py-24 px-6 md:px-12 lg:px-16 flex flex-col items-center justify-center">
      <div className="w-full max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 w-full">
          {/* Card 1: Local Support */}
          <div className="group relative bg-[#F6F5F2] rounded-[32px] p-8 md:p-12 overflow-hidden flex flex-col justify-between min-h-[320px] border border-border/40">
            <div className="relative z-10 w-16 h-16 bg-white rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.05)] flex items-center justify-center mb-12">
              <Headphones className="w-8 h-8 text-foreground" />
            </div>
            
            <div className="relative z-10">
              <h3 className="text-2xl md:text-3xl font-medium text-foreground mb-4 tracking-tight">{t('support.title')}</h3>
              <p className="text-foreground/70 leading-relaxed text-base md:text-lg mb-8">
                {t('support.description')}
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-foreground/80 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#2c9b67]" />
                  {t('support.item1')}
                </li>
                <li className="flex items-center gap-3 text-foreground/80 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#2c9b67]" />
                  {t('support.item2')}
                </li>
                <li className="flex items-center gap-3 text-foreground/80 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#2c9b67]" />
                  {t('support.item3')}
                </li>
              </ul>
            </div>
          </div>

          {/* Card 2: Security */}
          <div className="group relative bg-[#F6F5F2] rounded-[32px] p-8 md:p-12 overflow-hidden flex flex-col justify-between min-h-[320px] border border-border/40">
            <div className="relative z-10 w-16 h-16 bg-white rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.05)] flex items-center justify-center mb-12">
              <ShieldCheck className="w-8 h-8 text-foreground" />
            </div>
            
            <div className="relative z-10">
              <h3 className="text-2xl md:text-3xl font-medium text-foreground mb-4 tracking-tight">{t('security.title')}</h3>
              <p className="text-foreground/70 leading-relaxed text-base md:text-lg mb-8">
                {t('security.description')}
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-foreground/80 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  {t('security.item1')}
                </li>
                <li className="flex items-center gap-3 text-foreground/80 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  {t('security.item2')}
                </li>
                <li className="flex items-center gap-3 text-foreground/80 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  {t('security.item3')}
                </li>
              </ul>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
