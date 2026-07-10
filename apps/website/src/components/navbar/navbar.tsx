"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { NavigationMenu, NavigationMenuList } from "@/components/ui/navigation-menu";

import { ProductNavLink } from "./product-nav-link";
import { ResourceNavLink } from "./resource-nav-link";
import { CompanyNavLink } from "./company-nav-link";
import { MobileMenu } from "./mobile-menu";

const COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Team", href: "/team" },
  { label: "Careers", href: "/career" },
  { label: "Contact", href: "/contact" },
  { label: "News", href: "/news" },
];

const RESOURCE_LINKS = [
  { label: "Blog", href: "/blog" },
  { label: "Events", href: "/events" },
  { label: "Customer Stories", href: "/customers" },
  { label: "Help Center", href: "/help" },
  { label: "Newsletter", href: "/newsletter" },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Hide text if scrolled more than 50px
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full bg-background border-b border-border/40">
      <div 
        className={`container mx-auto flex max-w-screen-xl items-center justify-between px-6 md:px-12 transition-all duration-500 ease-in-out ${
          isScrolled ? "h-16" : "h-24"
        }`}
      >
        
        {/* Left: Logo & Brand */}
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-3">
            <Image 
              src="/logos/BIASHARA_ONE-NO-BG.png" 
              alt="Biashara One Logo" 
              width={48} 
              height={48} 
              className={`object-contain transition-all duration-500 ease-in-out ${
                isScrolled ? "w-10 h-10" : "w-12 h-12"
              }`}
            />
            <span 
              className={`hidden lg:inline-block text-3xl md:text-5xl font-normal tracking-tight text-foreground transition-all duration-500 ease-in-out overflow-hidden whitespace-nowrap ${
                isScrolled ? "max-w-0 opacity-0 ml-0" : "max-w-[300px] opacity-100 ml-2"
              }`}
            >
              Biashara One
            </span>
          </Link>
        </div>

        {/* Right Side: Navigation, CTAs & Mobile Menu */}
        <div className="flex items-center gap-4">
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <div className="hidden lg:flex">
            <NavigationMenu>
              <NavigationMenuList>
                <ProductNavLink />
                <Link href="/developer" className="uppercase text-xs font-normal tracking-wider text-foreground hover:text-muted-foreground hover:bg-transparent rounded-none px-3">
                  developers
                </Link>
                <CompanyNavLink title="COMPANY" links={COMPANY_LINKS} />
                <ResourceNavLink title="RESOURCES" links={RESOURCE_LINKS} />
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Right: Desktop CTA Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Button 
            variant="outline" 
            className="rounded-lg border-foreground hover:border-foreground/20 text-foreground font-normal text-xs tracking-widest uppercase py-2 px-4 transition-colors" 
            asChild
          >
            <a href="http://localhost:3002">TRY FOR FREE</a>
          </Button>
          <Button 
            className="rounded-lg bg-[#1a1414] hover:bg-[#1a1414]/90 text-white font-normal text-xs tracking-widest uppercase py-2 px-4 transition-colors shadow-sm" 
            asChild
          >
            <Link href="/contact">CONTACT SALES</Link>
          </Button>
        </div>
        </nav>

        {/* Mobile Menu */}
        <MobileMenu companyLinks={COMPANY_LINKS} resourceLinks={RESOURCE_LINKS} />
        </div>
        
      </div>
    </header>
  );
}
