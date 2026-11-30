'use client';

import * as React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Store, Wallet, Calculator, MonitorCog, User, MapPin } from 'lucide-react';
import { BusinessProfileForm } from './components/BusinessProfileForm';
import { UserProfileForm } from './components/UserProfileForm';
import { FinancialSettingsForm } from './components/FinancialSettingsForm';
import { POSSettingsForm } from './components/POSSettingsForm';
import { SystemPreferencesForm } from './components/SystemPreferencesForm';
import { LocationsSettingsForm } from './components/LocationsSettingsForm';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useTranslations } from 'next-intl';

export default function SettingsPage() {
  const { isLoading } = useTenantSettings();
  const t = useTranslations('Settings');
  const [activeTab, setActiveTab] = React.useState('profile');

  React.useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (['personal', 'profile', 'financials', 'pos', 'preferences', 'locations'].includes(hash)) {
        setActiveTab(hash);
      }
    };

    // Run once on mount
    handleHashChange();

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="space-y-0.5">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
        <p className="text-xs text-muted-foreground">
          {t('description')}
        </p>
      </div>

      <Tabs 
        value={activeTab} 
        onValueChange={(v) => {
          setActiveTab(v);
          window.history.pushState(null, '', `#${v}`);
        }} 
        className="space-y-6"
      >
        <TabsList className="bg-transparent border-b border-border/60 w-full justify-start rounded-none p-0 h-auto gap-4 sm:gap-6 flex-row flex-nowrap overflow-x-auto no-scrollbar whitespace-nowrap">
          <TabsTrigger 
            value="personal" 
            className="text-xs font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0.5 py-2.5 transition-colors gap-1.5"
          >
            <User className="size-3.5" />
            <span>{t('tabs.personal')}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="profile" 
            className="text-xs font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0.5 py-2.5 transition-colors gap-1.5"
          >
            <Store className="size-3.5" />
            <span>{t('tabs.profile')}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="financials" 
            className="text-xs font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0.5 py-2.5 transition-colors gap-1.5"
          >
            <Wallet className="size-3.5" />
            <span>{t('tabs.financials')}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="pos" 
            className="text-xs font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0.5 py-2.5 transition-colors gap-1.5"
          >
            <Calculator className="size-3.5" />
            <span>{t('tabs.pos')}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="preferences" 
            className="text-xs font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0.5 py-2.5 transition-colors gap-1.5"
          >
            <MonitorCog className="size-3.5" />
            <span>{t('tabs.preferences')}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="locations" 
            className="text-xs font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0.5 py-2.5 transition-colors gap-1.5"
          >
            <MapPin className="size-3.5" />
            <span>{t('tabs.locations')}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="mt-4 border-none p-0 outline-none">
          <UserProfileForm />
        </TabsContent>

        <TabsContent value="profile" className="mt-4 border-none p-0 outline-none">
          <BusinessProfileForm />
        </TabsContent>

        <TabsContent value="financials" className="mt-4 border-none p-0 outline-none">
          <FinancialSettingsForm />
        </TabsContent>

        <TabsContent value="pos" className="mt-4 border-none p-0 outline-none">
          <POSSettingsForm />
        </TabsContent>

        <TabsContent value="preferences" className="mt-4 border-none p-0 outline-none">
          <SystemPreferencesForm />
        </TabsContent>

        <TabsContent value="locations" className="mt-4 border-none p-0 outline-none">
          <LocationsSettingsForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
