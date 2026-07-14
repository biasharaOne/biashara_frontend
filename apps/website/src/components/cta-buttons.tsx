import React from 'react'
import { Button } from '@/components/ui/button'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { cn } from "@/lib/utils"

export const CTAButtons = ({className ,startTrialText, demoText, startTrialLink, demoLink}: {className?: string, startTrialText: string, demoText: string, startTrialLink: string, demoLink: string}) => {
  return (
    <div className={cn("flex items-center gap-3", className)}>
        <Button
        className="rounded-lg bg-[#1a1414] hover:bg-[#1a1414]/90 text-white font-normal text-xs tracking-widest uppercase py-2 px-4 transition-colors shadow-sm"
        asChild>
        <a href={startTrialLink}>
            {startTrialText}
        </a>
        </Button>
        <Button
        variant="outline"
        className={cn("rounded-lg border-foreground hover:border-foreground/20 text-foreground font-normal text-xs tracking-widest uppercase py-2 px-4 transition-colors"
        )}
        asChild>
        <a href={demoLink}>
            {demoText}
        </a>
        </Button>
    </div>
  )
}