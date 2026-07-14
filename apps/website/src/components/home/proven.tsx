import React from "react";
import { useTranslations } from "next-intl";

export function Proven() {
  const t = useTranslations('proven');
  return (
    <section className="w-full bg-white py-16 md:py-24 border-y border-border/40">
      <div className="w-full max-w-screen-xl mx-auto px-6 md:px-12 lg:px-16 flex flex-col lg:flex-row gap-12 lg:gap-24">
        
        {/* Left text */}
        <div className="lg:w-1/4 shrink-0">
          <h2 className="text-3xl md:text-3xl font-medium tracking-tight text-foreground">
            {t('title')}
          </h2>
          <p className="text-foreground/70 mt-4 text-sm leading-relaxed pr-4">
            {t('description')}
          </p>
        </div>

        {/* Right cards */}
        <div className="lg:w-3/4 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          
          {/* Card 1 */}
          <div className="bg-[#2c9b67] text-white rounded-[20px] p-6 md:p-8 aspect-square flex flex-col justify-between hover:scale-[1.02] transition-transform duration-300">
            <div className="flex justify-between items-start">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
              <div className="text-6xl md:text-5xl lg:text-6xl font-normal tracking-tighter">
                10k+
              </div>
            </div>
            <div className="flex justify-between items-end">
              <div className="text-lg md:text-sm text-white/80 max-w-[80%] font-normal leading-tight">
                {t('stats.merchants')}
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-[#2c9b67] text-white rounded-[20px] p-6 md:p-8 aspect-square flex flex-col justify-between hover:scale-[1.02] transition-transform duration-300">
            <div className="flex justify-between items-start">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
              <div className="text-6xl md:text-5xl lg:text-6xl font-normal tracking-tighter">
                5M+
              </div>
            </div>
            <div className="flex justify-between items-end">
              <div className="text-lg md:text-sm text-white/80 max-w-[80%] font-normal leading-tight">
                {t('stats.transactions')}
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-[#2c9b67] text-white rounded-[20px] p-6 md:p-8 aspect-square flex flex-col justify-between hover:scale-[1.02] transition-transform duration-300">
            <div className="flex justify-between items-start">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
              <div className="text-6xl md:text-5xl lg:text-6xl font-normal tracking-tighter">
                99%
              </div>
            </div>
            <div className="flex justify-between items-end">
              <div className="text-lg md:text-sm text-white/80 max-w-[80%] font-normal leading-tight">
                {t('stats.satisfaction')}
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
