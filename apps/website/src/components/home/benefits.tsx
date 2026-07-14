import Link from "next/link";
import { ArrowRight, Box, Smartphone, WifiOff, FileText, Users, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const BENEFITS_ITEMS = [
  { id: "01", key: "inventory", icon: <Box className="h-5 w-5 text-white" />, link: "/features/inventory" },
  { id: "02", key: "invoicing", icon: <FileText className="h-5 w-5 text-white" />, link: "/features/invoicing" },
  { id: "03", key: "crm", icon: <Users className="h-5 w-5 text-white" />, link: "/features/crm" },
  { id: "04", key: "payments", icon: <Smartphone className="h-5 w-5 text-white" />, link: "/features/payments" },
  { id: "05", key: "analytics", icon: <BarChart3 className="h-5 w-5 text-white" />, link: "/features/analytics" },
  { id: "06", key: "offline", icon: <WifiOff className="h-5 w-5 text-white" />, link: "/features/offline" }
];

import { useTranslations } from 'next-intl';

export function Benefits() {
  const t = useTranslations('benefits');
  return (
    <section className="w-full bg-background pt-24 pb-32">
      <div className="max-w-screen-2xl mx-auto px-6 md:px-12 lg:px-16">
        
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-24 mb-8 lg:mb-24">
          <div className="flex-1">
            <span className="font-mono text-xs tracking-[0.2em] uppercase mb-12 block text-muted-foreground self-start">
              {t('label')}
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-normal tracking-tight text-foreground leading-[1.05] max-w-2xl">
              {t('title')}
            </h2>
          </div>
          <div className="flex-1 flex items-end lg:pb-4">
            <p className="text-muted-foreground text-base leading-relaxed max-w-2xl">
              {t('description')}
            </p>
          </div>
        </div>

        {/* Comparison Table Section */}
        <div className="flex flex-col border-t border-border">
          {BENEFITS_ITEMS.map((benefit, idx) => (
            <div key={idx} className="flex flex-col md:flex-row items-start py-8 md:py-8 lg:py-6 border-b border-border/95 gap-3 md:gap-6 lg:gap-8 group">
              
              {/* Col 1: ID, Icon & Title */}
              <div className="flex items-center gap-6 w-full md:w-[40%] lg:w-[28%] flex-none">
                <span className="font-mono text-xs font-semibold text-muted-foreground">{benefit.id}</span>
                <div className="h-12 w-12 rounded-xl bg-[#1a1414] flex items-center justify-center flex-none group-hover:scale-105 transition-transform duration-300 shadow-sm">
                  {benefit.icon}
                </div>
                <span className="text-lg xl:text-xl font-medium tracking-tight">{t(`items.${benefit.key}.title` as any)}</span>
              </div>

              <div className="flex flex-col lg:flex-row gap-3 group">
              {/* Col 2: The Demo / Theory */}
              <div className="w-full lg:w-[24%] flex flex-col gap-3">
                <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">{t('theory')}</span>
                <p className="text-sm text-foreground/70 leading-relaxed pr-4">{t(`items.${benefit.key}.theory` as any)}</p>
              </div>

              {/* Col 3: The Reality */}
              <div className="w-full lg:w-[24%] flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">{t('reality')}</span>
                </div>
                <p className="text-sm text-foreground/70 leading-relaxed pr-4">{t(`items.${benefit.key}.reality` as any)}</p>
              </div>

              {/* Séparateur adaptatif (Horizontal sur Mobile, Vertical sur PC) */}
              <Separator orientation="horizontal" className="block md:hidden w-full my-2 bg-border/50" />
              <Separator orientation="vertical" className="hidden lg:block h-24 mx-2 bg-border/50" />

              {/* Col 4: With Biashara */}
              <div className="w-full lg:w-[24%] flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-[#2C9C67]" />
                  <span className="font-mono text-[10px] tracking-widest text-foreground font-semibold uppercase">{t('withUs')}</span>
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed pr-4">{t(`items.${benefit.key}.withUs` as any)}</p>
              </div>
          
              {/* Col 5: Button */}
              <div className="w-full lg:flex-1 flex justify-start lg:justify-end mt-4 lg:mt-0">
                <Button variant="outline" className="rounded-xl font-mono text-[10px] tracking-widest uppercase px-6 h-12 border-border hover:bg-[#1a1414] hover:text-white transition-colors group/btn shadow-sm" asChild>
                  <Link href={benefit.link}>
                    {t('explore')} <ArrowRight className="ml-2 h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </Button>
              </div>
              </div>
              
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
