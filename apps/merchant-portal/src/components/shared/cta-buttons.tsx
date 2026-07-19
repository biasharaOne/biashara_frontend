import React from 'react'
import { Link } from '@/i18n/routing'
import { Button } from '@/components/ui/button'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { cn } from "@/lib/utils"

export const CTAButtons = ({className ,startTrialText, demoText, startTrialLink, demoLink}: {className?: string, startTrialText: string, demoText: string, startTrialLink: string, demoLink: string}) => {
  return (
    <div className={cn("flex items-center gap-3", className)}>
        <Button
        className="rounded-lg bg-white dark:bg-[#1a1414] hover:bg-white/95 text-gray-900 dark:text-white font-normal text-xs tracking-widest uppercase py-2 px-4 transition-colors shadow-sm"
        asChild>
        <Link href={startTrialLink}>
            {startTrialText}
        </Link>
        </Button>
        <Button
        variant="outline"
        className={cn("bg-[#1a1414] dark:bg-white hover:bg-[#1a1414] hover:text-white rounded-lg border-white dark:border-gray-900 hover:border-gray-200 text-white dark:text-gray-900 font-normal text-xs tracking-widest uppercase py-2 px-4 transition-colors"
        )}
        asChild>
        <Link href={demoLink}>
            {demoText}
        </Link>
        </Button>
    </div>
  )
}