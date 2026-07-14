"use client";

import React from "react";
import { Star } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import { useTranslations } from "next-intl";

const TESTIMONIES_KEYS = [
  { key: "chancelvie", starts: 5 },
  { key: "junior", starts: 5 },
  { key: "merveille", starts: 5 },
];

export function Testimonies() {
  const t = useTranslations('testimonies');
  return (
    <section className="w-full bg-background pb-24 px-6 md:px-12 lg:px-16">
      <div className="max-w-screen-2xl mx-auto bg-[#F6F5F2] rounded-[32px] md:rounded-[48px] p-8 md:p-12 lg:p-16 flex flex-col items-center">
        
        {/* Top Content */}
        <div className="text-center max-w-3xl mx-auto flex flex-col items-center">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-medium tracking-tight text-foreground mb-8 leading-[1.1]">
            {t('title')}
          </h2>
          <Button className="rounded-full bg-[#111111] hover:bg-black text-white px-8 py-6 text-xs font-mono tracking-wider uppercase asChild">
            <Link href="blog/customer-stories">
              {t('readMore')}
            </Link>
          </Button>
        </div>

        <Separator className="w-full my-12 bg-border/40" />

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
          {TESTIMONIES_KEYS.map((testimonie) => (
            <Link 
              href={`/blog/customer-stories/${testimonie.key}`}
              key={testimonie.key} 
              className="flex flex-col bg-white rounded-[24px] p-8 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-border/20 hover:shadow-lg hover:bg-[#e2dbda] hover:-translate-y-1 transition-all duration-300 cursor-pointer"
            >
              <div className="flex flex-row gap-1 mb-6">
                {[...Array(testimonie.starts)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-[#2c9b67] text-[#2c9b67]" />
                ))}
              </div>
              <p className="text-base md:text-lg text-foreground/80 mb-8 font-medium leading-relaxed flex-1">
                "{t(`items.${testimonie.key}.description` as any)}"
              </p>
              <div className="mt-auto">
                <p className="text-sm font-semibold text-foreground">{t(`items.${testimonie.key}.name` as any)}</p>
                <p className="text-xs text-muted-foreground mt-1">{t(`items.${testimonie.key}.title` as any)}</p>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
