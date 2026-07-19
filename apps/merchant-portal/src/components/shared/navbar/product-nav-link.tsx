import { Link } from '@/i18n/routing';
import { ArrowRight, Package, Server, CreditCard } from "lucide-react";
import { 
  NavigationMenuItem, 
  NavigationMenuTrigger, 
  NavigationMenuContent 
} from "@/components/ui/navigation-menu";
import { ProductCard } from "./product-card";
import { useTranslations } from 'next-intl';

export function ProductNavLink() {
  const t = useTranslations('navbar');
  return (
    <NavigationMenuItem className="hidden md:flex">
      <NavigationMenuTrigger className="uppercase text-xs font-normal tracking-wider text-white dark:text-gray-900 dark:hover:text-gray-900/90 hover:text-white/90 dark:data-[state=open]:text-gray-900/90 data-[state=open]:text-white/90 bg-transparent data-[state=open]:bg-transparent rounded-none px-3">
        {t('products')}
      </NavigationMenuTrigger>
      <NavigationMenuContent className="mt-8">
        <div className="w-[800px]">
          <div className="p-6">
          <div className="mb-4 text-xs font-normal text-muted-foreground px-2">{t('productsMenu.title')}</div>
          <div className="grid grid-cols-3 gap-2">
            <ProductCard 
              title={t('productsMenu.features.title')}
              description={t('productsMenu.features.desc')}
              href="/features"
              icon={Package}
            />
            <ProductCard 
              title={t('productsMenu.offlineBox.title')}
              description={t('productsMenu.offlineBox.desc')}
              href="/hardware"
              icon={Server}
            />
            <ProductCard 
              title={t('productsMenu.payments.title')}
              description={t('productsMenu.payments.desc')}
              href="/payments"
              icon={CreditCard}
            />
          </div>
        </div>
        </div>

        <div className="p-4 px-8 border-t border-border flex justify-between items-center">
          <div className="text-xs font-normal text-muted-foreground">
            {t('productsMenu.helpText')}
          </div>
          <Link href="/contact" className="text-xs font-normal text-foreground hover:underline flex items-center">
            {t('productsMenu.talkToSales')} <ArrowRight className="ml-1 h-3 w-3" />
          </Link>
        </div>
      </NavigationMenuContent>
    </NavigationMenuItem>
  );
}
