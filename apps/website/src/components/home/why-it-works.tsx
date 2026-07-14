"use client";

import React, { useRef } from "react";
import { Network, ShoppingCart, Wallet, Package, LineChart, TrendingUp } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { motion, useScroll, useTransform } from "framer-motion";


import { useTranslations } from "next-intl";

const WORKFLOW_STEPS_KEYS = [
  {
    key: "step1",
    icon: <Network className="h-5 w-5 text-foreground" />,
    type: "valley"
  },
  {
    key: "step2",
    icon: <Wallet className="h-5 w-5 text-foreground" />,
    type: "peak"
  },
  {
    key: "step3",
    icon: <Package className="h-5 w-5 text-foreground" />,
    type: "valley"
  },
  {
    key: "step4",
    icon: <LineChart className="h-5 w-5 text-foreground" />,
    type: "peak"
  },
  {
    key: "step5",
    icon: <TrendingUp className="h-5 w-5 text-foreground" />,
    type: "valley"
  }
];

export function WhyItWorks() {
  const t = useTranslations('whyItWorks');
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });
  
  // Maps scroll progress (0 to 1) to dash offset (0 to -1) to move the dot forward
  const dotOffset = useTransform(scrollYProgress, [0, 1], [0, -1]);

  return (
    <section ref={containerRef} className="relative w-full bg-background pb-24 px-6 md:px-12 lg:px-16">
      <div className="max-w-screen-2xl mx-auto bg-[#F6F5F2] rounded-[32px] md:rounded-[48px] p-8 md:p-16 lg:p-10 flex flex-col items-center">

        {/* Top Content */}
        <div className="text-center max-w-3xl mx-auto flex flex-col items-center mt-4">
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-6 font-semibold">
            {t('label')}
          </span>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-base tracking-tight text-foreground mb-6 leading-[1.1]">
            {t('title')}
          </h2>
          <p className="text-foreground/70 text-sm md:text-base leading-relaxed max-w-2xl">
            {t('description')}
          </p>
        </div>

        <Separator className="w-full my-8 md:my-6 bg-border/40" />

        {/* Mobile View - Vertical Timeline */}
        <div className="flex flex-col gap-2 md:gap-8 lg:hidden relative w-full pb-8">
          <div className="absolute left-6 top-4 bottom-4 w-px bg-border/50" />
          {WORKFLOW_STEPS_KEYS.map((step, idx) => (
            <div key={idx} className="flex gap-2 md:gap-6 relative z-10 w-full">
              <div className="h-12 w-12 rounded-full bg-[#F6F5F2] border border-border flex items-center justify-center flex-none">
                {step.icon}
              </div>
              <div className="flex flex-col pt-3">
                <h3 className="font-medium text-foreground text-sm">{t(`steps.${step.key}.title` as any)}</h3>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{t(`steps.${step.key}.description` as any)}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View - Wave Workflow */}
        <div className="hidden lg:block relative w-full h-[320px]">
          {/* The Wave SVG */}
          <svg className="absolute top-1/2 left-0 w-full h-[200px] -translate-y-1/2 pointer-events-none overflow-visible" viewBox="0 0 1000 200" preserveAspectRatio="none">
            <path
              d="M 0,100 C 50,100 50,180 100,180 C 200,180 200,20 300,20 C 400,20 400,180 500,180 C 600,180 600,20 700,20 C 800,20 800,180 900,180 C 950,180 950,100 1000,100"
              fill="none"
              stroke="#E5E5E5"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
            {/* The traveling red dot */}
            <motion.path
              d="M 0,100 C 50,100 50,180 100,180 C 200,180 200,20 300,20 C 400,20 400,180 500,180 C 600,180 600,20 700,20 C 800,20 800,180 900,180 C 950,180 950,100 1000,100"
              fill="none"
              stroke="#ef4444"
              strokeWidth="8"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              pathLength="1"
              style={{
                strokeDasharray: "0.0001 1",
                strokeDashoffset: dotOffset
              }}
            />
          </svg>

          {/* Grid matching the SVG peaks and valleys */}
          <div className="absolute inset-0 grid grid-cols-5 w-full h-full">
            {WORKFLOW_STEPS_KEYS.map((step, idx) => (
              <WaveStep key={idx} step={step} idx={idx} scrollYProgress={scrollYProgress} />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

function WaveStep({ step, idx, scrollYProgress }: { step: any, idx: number, scrollYProgress: any }) {
  const t = useTranslations('whyItWorks');
  // Each icon is positioned at exactly 10%, 30%, 50%, 70%, 90% of the SVG width.
  const threshold = idx * 0.2 + 0.1;
  
  // Animation triggers right as the dot passes the icon
  const scale = useTransform(scrollYProgress, [threshold - 0.05, threshold, threshold + 0.05], [1, 1.3, 1]);
  const borderColor = useTransform(scrollYProgress, [threshold - 0.02, threshold], ["#E5E5E5", "#2c9b67"]);
  const boxShadow = useTransform(scrollYProgress, 
    [threshold - 0.05, threshold, threshold + 0.05], 
    ["0px 0px 0px rgba(239,68,68,0)", "0px 0px 20px #2c9b67", "0px 0px 0px rgba(239,68,68,0)"]
  );

  return (
    <div className="relative w-full h-full">
      {/* Icon positioned at the peak or valley */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-[#F6F5F2] border-2 flex items-center justify-center z-10"
        style={{ 
          top: step.type === "valley" ? "240px" : "80px",
          scale,
          borderColor,
          boxShadow
        }}
      >
        {step.icon}
      </motion.div>

      {/* Text Block positioned inside the curves */}
      {step.type === "valley" ? (
        <div className="absolute bottom-[150px] left-0 w-full px-4 xl:px-6 text-center flex flex-col items-center">
          <h3 className="font-medium text-foreground text-sm xl:text-sm">{t(`steps.${step.key}.title` as any)}</h3>
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed max-w-[200px]">{t(`steps.${step.key}.description` as any)}</p>
        </div>
      ) : (
        <div className="absolute top-[150px] left-0 w-full px-4 xl:px-6 text-center flex flex-col items-center">
          <h3 className="font-medium text-foreground text-sm">{t(`steps.${step.key}.title` as any)}</h3>
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed max-w-[200px]">{t(`steps.${step.key}.description` as any)}</p>
        </div>
      )}
    </div>
  );
}
