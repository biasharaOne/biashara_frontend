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
import { CTAButtons } from "../cta-buttons";
import { useTranslations } from 'next-intl';

export function Navbar() {
  const t = useTranslations('navbar');
  const [isScrolled, setIsScrolled] = useState(false);

  const COMPANY_LINKS = [
    { label: t('companyLinks.aboutUs'), href: "/about" },
    { label: t('companyLinks.team'), href: "/team" },
    { label: t('companyLinks.careers'), href: "/career" },
    { label: t('companyLinks.contact'), href: "/contact" },
    { label: t('companyLinks.news'), href: "/news" },
  ];

  const RESOURCE_LINKS = [
    { label: t('resourceLinks.blog'), href: "/blog" },
    { label: t('resourceLinks.events'), href: "/events" },
    { label: t('resourceLinks.customerStories'), href: "/customers" },
    { label: t('resourceLinks.helpCenter'), href: "/help" },
    { label: t('resourceLinks.newsletter'), href: "/newsletter" },
  ];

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
    <header className="sticky top-0 z-50 w-full bg-background">
      <div 
        className={`container mx-auto flex max-w-screen-2xl items-center justify-between px-6 md:px-16 transition-all duration-500 ease-in-out ${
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
            <div 
              className={`hidden xl:grid transition-all duration-500 ease-in-out ${
                isScrolled ? "grid-cols-[0fr] opacity-0 ml-0" : "grid-cols-[1fr] opacity-100 ml-2"
              }`}
            >
              <span className="text-3xl md:text-5xl font-normal tracking-tight text-foreground overflow-hidden whitespace-nowrap">
                Biashara One
              </span>
            </div>
          </Link>
        </div>

        {/* Right Side: Navigation, CTAs & Mobile Menu */}
        <div className="flex items-center gap-4">
          <nav className="hidden md:flex items-center gap-1 xl:gap-2">
          <div className="hidden xl:flex">
            <NavigationMenu>
              <NavigationMenuList>
                <ProductNavLink />
                <Link href="/developer" className="uppercase text-xs font-normal tracking-wider text-foreground hover:text-muted-foreground hover:bg-transparent rounded-none px-3">
                  {t('developers')}
                </Link>
                <CompanyNavLink title={t('company')} links={COMPANY_LINKS} />
                <ResourceNavLink title={t('resources')} links={RESOURCE_LINKS} />
              </NavigationMenuList>
            </NavigationMenu>
          </div>

        {/* Right: Desktop CTA Buttons */}
        <CTAButtons
        startTrialText={t('tryForFree')} demoText={t('contactSales')} startTrialLink="http://localhost:3002" demoLink="/contact"/>
        </nav>

        {/* Mobile Menu */}
        <MobileMenu companyLinks={COMPANY_LINKS} resourceLinks={RESOURCE_LINKS} />
        </div>
        
      </div>
    </header>
  );
}
