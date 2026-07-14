import React from "react";
import { UserPlus, Store, PackagePlus, Calculator } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function WhereToStart() {
  const t = useTranslations('whereToStart');
  return (
    <section className="w-full bg-background py-24 px-6 md:px-12 lg:px-16 flex flex-col items-center justify-center">
      <div className="w-full max-w-7xl mx-auto flex flex-col items-center">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-4 block font-semibold">
            {t('label')}
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-medium tracking-tight text-foreground mb-6 leading-[1.1]">
            {t('title')}
          </h2>
          <p className="text-foreground/70 text-base md:text-lg">
            {t('description')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
          
          {/* Step 1 */}
          <div className="bg-[#F6F5F2] rounded-[32px] p-8 flex flex-col min-h-[380px] border border-border/40">
            <div className="w-14 h-14 bg-white rounded-[16px] shadow-sm flex items-center justify-center mb-8">
              <UserPlus className="w-6 h-6 text-foreground" />
            </div>
            <h3 className="text-xl md:text-2xl font-medium text-foreground mb-4 tracking-tight">
              {t('steps.step1.title')}
            </h3>
            <p className="text-foreground/70 text-sm md:text-base leading-relaxed flex-1 mb-8">
              {t('steps.step1.description')}
            </p>
            <Button className="w-fit rounded-lg bg-[#111111] hover:bg-black text-white px-6 py-5 h-auto text-[10px] sm:text-xs font-mono tracking-widest uppercase mt-auto asChild">
              <Link href="dashoard/onboarding">{t('explore')}</Link>
            </Button>
          </div>

          {/* Step 2 */}
          <div className="bg-[#F6F5F2] rounded-[32px] p-8 flex flex-col min-h-[380px] border border-border/40">
            <div className="w-14 h-14 bg-white rounded-[16px] shadow-sm flex items-center justify-center mb-8">
              <Store className="w-6 h-6 text-foreground" />
            </div>
            <h3 className="text-xl md:text-2xl font-medium text-foreground mb-4 tracking-tight">
              {t('steps.step2.title')}
            </h3>
            <p className="text-foreground/70 text-sm md:text-base leading-relaxed flex-1 mb-8">
              {t('steps.step2.description')}
            </p>
            <Button className="w-fit rounded-lg bg-[#111111] hover:bg-black text-white px-6 py-5 h-auto text-[10px] sm:text-xs font-mono tracking-widest uppercase mt-auto asChild">
              <Link href="/dashboard/settings">{t('explore')}</Link>
            </Button>
          </div>

          {/* Step 3 */}
          <div className="bg-[#F6F5F2] rounded-[32px] p-8 flex flex-col min-h-[380px] border border-border/40">
            <div className="w-14 h-14 bg-white rounded-[16px] shadow-sm flex items-center justify-center mb-8">
              <PackagePlus className="w-6 h-6 text-foreground" />
            </div>
            <h3 className="text-xl md:text-2xl font-medium text-foreground mb-4 tracking-tight">
              {t('steps.step3.title')}
            </h3>
            <p className="text-foreground/70 text-sm md:text-base leading-relaxed flex-1 mb-8">
              {t('steps.step3.description')}
            </p>
            <Button className="w-fit rounded-lg bg-[#111111] hover:bg-black text-white px-6 py-5 h-auto text-[10px] sm:text-xs font-mono tracking-widest uppercase mt-auto asChild">
              <Link href="/dashboard/inventory">{t('explore')}</Link>
            </Button>
          </div>

          {/* Step 4 */}
          <div className="bg-[#F6F5F2] rounded-[32px] p-8 flex flex-col min-h-[380px] border border-border/40">
            <div className="w-14 h-14 bg-white rounded-[16px] shadow-sm flex items-center justify-center mb-8">
              <Calculator className="w-6 h-6 text-foreground" />
            </div>
            <h3 className="text-xl md:text-2xl font-medium text-foreground mb-4 tracking-tight">
              {t('steps.step4.title')}
            </h3>
            <p className="text-foreground/70 text-sm md:text-base leading-relaxed flex-1 mb-8">
              {t('steps.step4.description')}
            </p>
            <Button className="w-fit rounded-lg bg-[#111111] hover:bg-black text-white px-6 py-5 h-auto text-[10px] sm:text-xs font-mono tracking-widest uppercase mt-auto asChild">
              <Link href="/dashboard/pos">{t('explore')}</Link>
            </Button>
          </div>

        </div>
      </div>
    </section>
  );
}
