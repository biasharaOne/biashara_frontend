import React from "react";
import Link from "next/link";
import { Zap, MessageCircle, Braces } from "lucide-react";
import { useTranslations } from "next-intl";

export function GetStarted() {
  const t = useTranslations('getStarted');
  return (
    <section className="w-full bg-background py-24 px-6 md:px-12 lg:px-16 flex flex-col items-center justify-center">
      <div className="text-center mb-16">
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-4 block font-semibold">
          {t('label')}
        </span>
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-medium tracking-tight text-foreground">
          {t('title')}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl mx-auto">
        
        {/* Card 1: Try for free */}
        <Link href="http://localhost:3002" className="bg-[#F6F5F2] rounded-[24px] p-6 md:p-8 flex flex-col justify-between min-h-[160px] md:min-h-[180px] hover:bg-[#EAE9E5] transition-colors group cursor-pointer">
          <div className="w-14 h-14 bg-white rounded-[16px] shadow-[0_2px_10px_rgba(0,0,0,0.05)] flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
            <Zap className="w-6 h-6 text-foreground" />
          </div>
          <span className="text-lg md:text-xl font-medium text-foreground mt-8 tracking-tight">{t('tryForFree')}</span>
        </Link>

        {/* Card 2: Talk to sales */}
        <Link href="/contact" className="bg-[#F6F5F2] rounded-[24px] p-6 md:p-8 flex flex-col justify-between min-h-[160px] md:min-h-[180px] hover:bg-[#EAE9E5] transition-colors group cursor-pointer">
          <div className="w-14 h-14 bg-white rounded-[16px] shadow-[0_2px_10px_rgba(0,0,0,0.05)] flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
            <MessageCircle className="w-6 h-6 text-foreground" />
          </div>
          <span className="text-lg md:text-xl font-medium text-foreground mt-8 tracking-tight">{t('talkToSales')}</span>
        </Link>

        {/* Card 3: Start building */}
        <Link href="/developers" className="bg-[#F6F5F2] rounded-[24px] p-6 md:p-8 flex flex-col justify-between min-h-[160px] md:min-h-[180px] hover:bg-[#EAE9E5] transition-colors group cursor-pointer">
          <div className="w-14 h-14 bg-white rounded-[16px] shadow-[0_2px_10px_rgba(0,0,0,0.05)] flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
            <Braces className="w-6 h-6 text-foreground" />
          </div>
          <span className="text-lg md:text-xl font-medium text-foreground mt-8 tracking-tight">{t('startBuilding')}</span>
        </Link>

      </div>
    </section>
  );
}
