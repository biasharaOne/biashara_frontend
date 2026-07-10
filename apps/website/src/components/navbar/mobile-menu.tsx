import Link from "next/link";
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

interface MobileMenuProps {
  companyLinks: { label: string; href: string }[];
  resourceLinks: { label: string; href: string }[];
}

export function MobileMenu({ companyLinks, resourceLinks }: MobileMenuProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden">
          <Image 
            src="/logos/mobile_menu_icon_bg_rm.png" 
            alt="Menu" 
            width={24} 
            height={24} 
            className="object-contain"
          />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md p-6 overflow-y-auto">
        <SheetHeader className="mb-6 text-left">
          <Image 
            src="/logos/BIASHARA_ONE-NO-BG.png" 
            alt="Biashara One Logo" 
            width={48} 
            height={48} 
            className="object-contain transition-all duration-500 ease-in-out w-10 h-10"
          />
        </SheetHeader>
        
        <div className="flex flex-col gap-6">
          <div>
          <Accordion type="single" collapsible defaultValue="product" className="w-full border-t-0">
            <AccordionItem value="product">
              <AccordionTrigger className="uppercase text-xs font-normal tracking-wider text-foreground hover:text-muted-foreground hover:bg-transparent rounded-none px-3">PRODUCTS</AccordionTrigger>
              <AccordionContent>
                 <div className="flex flex-col gap-4 pl-3 py-2">
                  <Link href="/features" className="flex flex-col gap-1 group">
                    <div className="flex items-center gap-2 font-normal text-xs text-foreground">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      Features
                    </div>
                    <span className="text-xs font-normal text-muted-foreground pl-6 group-hover:text-[#2C9C67] transition-colors">
                      Manage your entire business operations from a single dashboard.
                    </span>
                  </Link>
                  <Link href="/hardware" className="flex flex-col gap-1 group">
                    <div className="flex items-center gap-2 font-normal text-xs text-foreground">
                      <Server className="h-4 w-4 text-muted-foreground" />
                      Offline Box
                    </div>
                    <span className="text-xs font-normal text-muted-foreground pl-6 group-hover:text-[#2C9C67] transition-colors">
                      Continue selling seamlessly without internet connection.
                    </span>
                  </Link>
                  <Link href="/payments" className="flex flex-col gap-1 group">
                    <div className="flex items-center gap-2 font-normal text-xs text-foreground">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      Payments
                    </div>
                    <span className="text-xs font-normal text-muted-foreground pl-6 group-hover:text-[#2C9C67] transition-colors">
                      Accept Mobile Money, Cards, and Cash securely.
                    </span>
                  </Link>
                </div>
            </AccordionContent>
            </AccordionItem>
            <AccordionItem value="developer">
              <AccordionTrigger className="uppercase text-xs font-normal tracking-wider text-foreground hover:text-muted-foreground hover:bg-transparent rounded-none px-3">DEVELOPERS</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-4 pl-3 py-2">
                  <Link href="/developer" className="text-xs font-normal hover:text-[#2C9C67] transition-colors">
                    API Documentation
                  </Link>
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="company">
              <AccordionTrigger className="uppercase text-xs font-normal tracking-wider text-foreground hover:text-muted-foreground hover:bg-transparent rounded-none px-3">COMPANY</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-4 pl-3 py-2">
                  {companyLinks.map(link => (
                    <Link key={link.href} href={link.href} className="text-xs font-normal hover:text-[#2C9C67] transition-colors">
                      {link.label}
                    </Link>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="resources">
              <AccordionTrigger className="uppercase text-xs font-normal tracking-wider text-foreground hover:text-muted-foreground hover:bg-transparent rounded-none px-3">RESOURCES</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-4 pl-3 py-2">
                  {resourceLinks.map(link => (
                    <Link key={link.href} href={link.href} className="text-xs font-normal hover:text-[#2C9C67] transition-colors">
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
            <Button variant="outline" className="w-full rounded-lg border-foreground hover:border-foreground/20 text-foreground font-normal text-xs tracking-widest uppercase py-2 px-4 transition-colors" asChild>
              <a href="http://localhost:3002">TRY FOR FREE</a>
            </Button>
            <Button className="w-full rounded-lg bg-[#1a1414] hover:bg-[#1a1414]/90 text-white font-normal text-xs tracking-widest uppercase py-2 px-4 transition-colors shadow-sm" asChild>
              <Link href="/contact">CONTACT SALES</Link>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
