import { Link } from '@/i18n/routing';
import Image from "next/image";
import { Package, Server, CreditCard, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { useTranslations } from 'next-intl';

interface MobileMenuProps {
  companyLinks: { label: string; href: string }[];
  resourceLinks: { label: string; href: string }[];
}

export function MobileMenu({ companyLinks, resourceLinks }: MobileMenuProps) {
  const t = useTranslations('navbar');
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="xl:hidden">
          <Image 
            src="/logos/mobile_menu_icon_bg_rm_white.png"
            alt="Menu" 
            width={24} 
            height={24} 
            className="object-contain w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 block dark:hidden"
          />
          <Image 
            src="/logos/mobile_menu_icon_bg_rm.png" 
            alt="Menu" 
            width={24} 
            height={24} 
            className="object-contain w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 hidden dark:block"
          />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md p-6 overflow-y-auto bg-[#1a1414] dark:bg-[#ffffff] border-[#1a1414] dark:border-white">
        <SheetHeader className="mb-6 text-left">
          <Image 
            src="/logos/BIASHARA_ONE_WHITE.png"
            alt="Biashara One Logo" 
            width={48} 
            height={48} 
            className="object-contain transition-all duration-500 ease-in-out w-10 h-10 block dark:hidden"
          />
          <Image 
            src="/logos/BIASHARA_ONE_BLACK.png"
            alt="Biashara One Logo" 
            width={48} 
            height={48} 
            className="object-contain transition-all duration-500 ease-in-out w-10 h-10 hidden dark:block"
          />
        </SheetHeader>
        
        <div className="flex flex-col gap-6">
          <div>
          <Accordion type="single" collapsible defaultValue="product" className="w-full border-t-0">
            <AccordionItem value="product">
              <AccordionTrigger className="uppercase text-xs font-normal tracking-wider text-white dark:text-gray-900 hover:text-white/90 dark:hover:text-gray-900/90 dark:data-[state=open]:text-gray-900 data-[state=open]:text-white/90 bg-transparent data-[state=open]:bg-transparent rounded-none px-3">{t('products')}</AccordionTrigger>
              <AccordionContent>
                 <div className="flex flex-col gap-4 pl-3 py-2">
                  <Link href="/features" className="flex flex-col gap-1 group">
                    <div className="flex items-center gap-2 font-normal text-xs text-white dark:text-gray-900">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      {t('productsMenu.features.title')}
                    </div>
                    <span className="text-xs font-normal text-white/70 dark:text-gray-600 pl-6 group-hover:text-[#2C9C67] transition-colors">
                      {t('productsMenu.features.desc')}
                    </span>
                  </Link>
                  <Link href="/hardware" className="flex flex-col gap-1 group">
                    <div className="flex items-center gap-2 font-normal text-xs text-white dark:text-gray-900">
                      <Server className="h-4 w-4 text-muted-foreground" />
                      {t('productsMenu.offlineBox.title')}
                    </div>
                    <span className="text-xs font-normal text-white/70 dark:text-gray-600 pl-6 group-hover:text-[#2C9C67] transition-colors">
                      {t('productsMenu.offlineBox.desc')}
                    </span>
                  </Link>
                  <Link href="/payments" className="flex flex-col gap-1 group">
                    <div className="flex items-center gap-2 font-normal text-xs text-white dark:text-gray-900">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      {t('productsMenu.payments.title')}
                    </div>
                    <span className="text-xs font-normal text-white/70 dark:text-gray-600 pl-6 group-hover:text-[#2C9C67] transition-colors">
                      {t('productsMenu.payments.desc')}
                    </span>
                  </Link>
                </div>
            </AccordionContent>
            </AccordionItem>
            <AccordionItem value="company">
              <AccordionTrigger className="uppercase text-xs font-normal tracking-wider text-white dark:text-gray-900 hover:text-white/90 dark:hover:text-gray-900/90 dark:data-[state=open]:text-gray-900 data-[state=open]:text-white/90 bg-transparent data-[state=open]:bg-transparent rounded-none px-3">{t('company')}</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-4 pl-3 py-2">
                  {companyLinks.map(link => (
                    <Link key={link.href} href={link.href} className="text-xs font-normal text-white/90 dark:text-gray-800 hover:text-[#2C9C67] transition-colors">
                      {link.label}
                    </Link>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="resources">
              <AccordionTrigger className="uppercase text-xs font-normal tracking-wider text-white dark:text-gray-900 hover:text-white/90 dark:hover:text-gray-900/90 dark:data-[state=open]:text-gray-900 data-[state=open]:text-white/90 bg-transparent data-[state=open]:bg-transparent rounded-none px-3">{t('resources')}</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-4 pl-3 py-2">
                  {resourceLinks.map(link => (
                    <Link key={link.href} href={link.href} className="text-xs font-normal text-white/90 dark:text-gray-800 hover:text-[#2C9C67] transition-colors">
                      {link.label}
                    </Link>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-col gap-3 mt-4">
            <Button variant="outline" className="bg-[#1a1414] dark:bg-white w-full rounded-lg border-white dark:border-gray-900 hover:border-foreground/20 text-white dark:text-gray-900 font-normal text-xs tracking-widest uppercase py-2 px-4 transition-colors" asChild>
              <a href="http://localhost:3002">{t('tryForFree')}</a>
            </Button>
            <Button className="w-full rounded-lg bg-white dark:bg-[#1a1414] hover:bg-[#1a1414]/90 text-gray-900 dark:text-white font-normal text-xs tracking-widest uppercase py-2 px-4 transition-colors shadow-sm" asChild>
              <Link href="/contact">{t('contactSales')}</Link>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
