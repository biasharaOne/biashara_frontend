import React from "react";
import { Link } from "@/i18n/routing";
import { FiFacebook, FiTwitter, FiLinkedin, FiInstagram } from "react-icons/fi";
import Image from "next/image";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations('footer');

  return (
    <footer className="w-full bg-[#1a1414] dark:bg-[#efebe7] text-white pt-24 pb-12 px-6 md:px-12 lg:px-16 mt-0 rounded-t-4xl">
      <div className="max-w-screen-xl mx-auto">

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 mb-20">

          {/* Brand & Description */}
          <div className="lg:col-span-2 flex flex-col items-start">
            <div className="flex items-center gap-3 mb-6">
              <Link href="/" className="flex items-center gap-3">
                <Image
                  src="/logos/bg-tranparent-white.png"
                  alt="Biashara One Logo"
                  width={48}
                  height={48}
                  className="object-contain transition-all duration-500 ease-in-out w-24 h-24 block dark:hidden"
                />
                <Image
                  src="/logos/bg-transprent-black.png"
                  alt="Biashara One Logo"
                  width={48}
                  height={48}
                  className="object-contain transition-all duration-500 ease-in-out w-24 h-24 hidden dark:block"
                />
              </Link>
              <span className="font-bold tracking-tight text-2xl text-white dark:text-[#1a1414]">Biashara One</span>
            </div>
            <p className="text-white/60 dark:text-gray-900 text-sm md:text-base leading-relaxed max-w-sm mb-8">
              {t('description')}
            </p>
            <div className="flex gap-3">
              <Link href="#" className="w-10 h-10 rounded-full bg-white/5 dark:bg-[#1a1414] flex items-center justify-center hover:bg-[#2c9b67] transition-all hover:-translate-y-1">
                <FiFacebook className="w-4 h-4 text-white/90 dark:text-white/95" />
              </Link>
              <Link href="#" className="w-10 h-10 rounded-full bg-white/5 dark:bg-[#1a1414] flex items-center justify-center hover:bg-[#2c9b67] transition-all hover:-translate-y-1">
                <FiTwitter className="w-4 h-4 dark:text-white/95" />
              </Link>
              <Link href="#" className="w-10 h-10 rounded-full bg-white/5 dark:bg-[#1a1414] flex items-center justify-center hover:bg-[#2c9b67] transition-all hover:-translate-y-1">
                <FiLinkedin className="w-4 h-4 dark:text-white/95" />
              </Link>
              <Link href="#" className="w-10 h-10 rounded-full bg-white/5 dark:bg-[#1a1414] flex items-center justify-center hover:bg-[#2c9b67] transition-all hover:-translate-y-1">
                <FiInstagram className="w-4 h-4 dark:text-white/95" />
              </Link>
            </div>
          </div>

          {/* Links - Produit */}
          <div className="flex flex-col gap-4">
            <h4 className="font-semibold text-lg mb-2 dark:text-gray-900">{t('product.title')}</h4>
            <Link href="/features" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('product.features')}</Link>
            <Link href="/pricing" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('product.pricing')}</Link>
            <Link href="/offline" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('product.offline')}</Link>
            <Link href="/hardware" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('product.hardware')}</Link>
          </div>

          {/* Links - Ressources */}
          <div className="flex flex-col gap-4">
            <h4 className="font-semibold text-lg mb-2 dark:text-gray-900">{t('resources.title')}</h4>
            <Link href="/blog" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('resources.blog')}</Link>
            <Link href="/guides" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('resources.guides')}</Link>
            <Link href="/help" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('resources.help')}</Link>
            <Link href="/developers" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('resources.api')}</Link>
          </div>

          {/* Links - Entreprise */}
          <div className="flex flex-col gap-4">
            <h4 className="font-semibold text-lg mb-2 dark:text-gray-900">{t('company.title')}</h4>
            <Link href="/about" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('company.about')}</Link>
            <Link href="/careers" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('company.careers')}</Link>
            <Link href="/contact" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('company.contact')}</Link>
            <Link href="/partners" className="text-white/80 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-sm">{t('company.partners')}</Link>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="font-mono text-xs tracking-widest text-white/40 dark:text-gray-900/40 uppercase">
            {t('copyright')}
          </div>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-white/40 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-xs">{t('privacy')}</Link>
            <Link href="/terms" className="text-white/40 hover:text-white dark:text-gray-800 dark:hover:text-gray-700 transition-colors text-xs">{t('terms')}</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
