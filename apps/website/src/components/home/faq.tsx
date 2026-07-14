import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { useTranslations } from "next-intl";

const FAQ_ITEMS = ["item1", "item2", "item3", "item4", "item5", "item6"];

export function Faq() {
  const t = useTranslations('faq');

  return (
    <section className="w-full bg-white py-24 px-6 md:px-12 lg:px-16 border-t border-border/40">
      <div className="w-full max-w-screen-xl mx-auto flex flex-col md:flex-row gap-12 lg:gap-24">
        
        {/* Left Side: Title */}
        <div className="md:w-1/3 shrink-0">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-medium tracking-tight text-foreground leading-[1.1] sticky top-24">
            {t('title')}
          </h2>
        </div>

        {/* Right Side: Accordions */}
        <div className="md:w-2/3">
          <Accordion type="single" collapsible className="w-full">
            {FAQ_ITEMS.map((key) => (
              <AccordionItem key={key} value={key} className="border-b border-border py-2">
                <AccordionTrigger className="text-left font-medium text-sm md:text-lg hover:no-underline">
                  {t(`items.${key}.question` as any)}
                </AccordionTrigger>
                <AccordionContent className="text-foreground/70 leading-relaxed text-xs md:text-base pt-2 pb-6">
                  {t(`items.${key}.answer` as any)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

      </div>
    </section>
  );
}
