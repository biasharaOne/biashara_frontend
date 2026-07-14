import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { CTAButtons } from "../cta-buttons";
import { useTranslations } from 'next-intl';

const BRANDS = [
  { name: "MoMo", slug: "mtn" },
  { name: "Airtel Money", slug: "airtel" },
  { name: "Orange Money", slug: "orange" },
  { name: "M-Pesa", slug: "m-pesa" },
  { name: "Tigo Pesa", slug: "tigo-pesa" },
  { name: "Halopesa", slug: "halopesa" },
];

export function Hero() {
  const t = useTranslations('hero');
  return (
    <section className="w-full max-w-screen-2xl mx-auto">
      <div className="grid md:grid-cols-12 lg:grid-cols-12 xl:grid-cols-12 min-h-[55vh] md:min-h-[35vh] lg:min-h-[35vh] xl:min-h-[65vh]">
        <div className="md:col-span-8 lg:col-span-5 xl:col-span-5 flex flex-col justify-start items-start text-left xl:text-left p-6 pt-12 sm:p-8 md:p-12 lg:p-16 w-full">
          <div className="space-y-6 max-w-3xl flex flex-col items-start xl:items-start w-full">
            <div className="inline-flex items-center">
              <span className="text-xs text-left font-normal uppercase text-foreground pb-2">
                {t('label')}
              </span>
            </div>
            <h1 className="text-4xl text-left sm:text-5xl md:text-3xl lg:text-[2.2rem] xl:text-[3.8rem] 2xl:text-[3.2rem] 2xl:font-medium leading-[1.05] tracking-tighter font-normal text-foreground">
              {t.rich('title', {
                br: () => <br className="md:block xl:hidden 2xl:block" />,
                manage: (chunks) => <span className="flex items-center gap-2 text-[1.7rem] pt-6 lg:pt-4 lg:text-[1.3rem] xl:text-[2.6rem]">{chunks}</span>,
                arrow: () => <ArrowRight className="hidden lg:block md:hidden 2xl:block inline" />
              })}
            </h1>
            <p className="max-w-[540px] text-left sm:text-lg md:text-sm xl:text-lg 2xl:text-sm text-foreground/90 leading-relaxed pt-4 2xl:pt-8 mx-0 font-medium">
              {t('description')}
            </p>
            <CTAButtons
            className="pt-4 xl:pt-6"
            startTrialText={t('startTrial')} demoText={t('viewDemo')} startTrialLink="http://localhost:3002" demoLink="/contact"/>
          </div>
        </div>
        <div className="hidden md:flex md:col-span-4 lg:flex lg:col-span-7 xl:flex xl:col-span-7 py-12 pr-0 lg:pr-16 lg:pl-12  items-center justify-start relative overflow-hidden">
          <div className="w-full h-[400px] relative bg-muted/20 rounded-l-2xl lg:rounded-2xl overflow-hidden group">
            <Image src="/images/hero.png" alt="Biashara One Interface" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-left grayscale-75 group-hover:grayscale-50 transition-all duration-700 ease-in-out" priority />
          </div>
        </div>
      </div>
      <Separator className="w-11/12 mx-auto" />
      <div className="w-full max-w-screen-2xl mx-auto px-2 md:py-8 px-6 md:px-12 overflow-hidden">
        {/* Mobile/Tablet: Auto-scrolling Marquee */}
        <div className="flex lg:hidden w-full overflow-hidden">
          <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused] pb-4">
            {[...BRANDS, ...BRANDS].map((brand, idx) => (
              <Link
                key={`${brand.slug}-${idx}`}
                href={`/integrations/${brand.slug}`}
                className="w-[180px] flex-none group relative flex h-24 items-center justify-center overflow-hidden"
              >
                <span className="font-bold text-lg tracking-tighter text-muted-foreground transition-all duration-300 group-hover:blur-sm group-hover:scale-95 group-hover:opacity-50">
                  {brand.name}
                </span>

                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="flex items-center justify-center text-xs font-normal text-foreground px-3 py-1.5 uppercase gap-2">
                    <Plus className="ml-1 h-4 w-4" /> {t('learnMore')}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Desktop: Standard Grid */}
        <div className="hidden lg:grid grid-cols-6 gap-4">
          {BRANDS.map((brand) => (
            <Link
              key={brand.slug}
              href={`/integrations/${brand.slug}`}
              className="group relative flex h-24 items-center justify-center overflow-hidden"
            >
              <span className="font-bold text-lg tracking-tighter text-muted-foreground transition-all duration-300 group-hover:blur-sm group-hover:scale-95 group-hover:opacity-50">
                {brand.name}
              </span>

              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 backdrop-blur-[2px]">
                <span className="flex items-center justify-center text-xs font-normal text-foreground px-3 py-1.5 uppercase gap-2">
                  <Plus className="ml-1 h-4 w-4" /> {t('learnMore')}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
