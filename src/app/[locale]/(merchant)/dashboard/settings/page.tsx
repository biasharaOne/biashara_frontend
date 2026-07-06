'use client';

import * as React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Store, Wallet, Calculator, Settings, MonitorCog } from 'lucide-react';
import { BusinessProfileForm } from './components/BusinessProfileForm';
import { FinancialSettingsForm } from './components/FinancialSettingsForm';
import { POSSettingsForm } from './components/POSSettingsForm';
import { SystemPreferencesForm } from './components/SystemPreferencesForm';
import { LocationsSettingsForm } from './components/LocationsSettingsForm';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useTranslations } from 'next-intl';
import { MapPin } from 'lucide-react';

export default function SettingsPage() {
  const { isLoading } = useTenantSettings();
  const t = useTranslations('Settings');

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6 overflow-x-hidden">
      <PageHeader 
        title={t('title')} 
        description={t('description')}
        icon={Settings}
      />

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-transparent border-b border-border w-full justify-start rounded-none p-0 h-auto gap-4 md:gap-6 flex-row flex-nowrap overflow-x-auto no-scrollbar">
          <TabsTrigger 
            value="profile" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 py-3 pb-2 transition-none"
          >
            <Store className="mr-2 h-4 w-4" />
            {t('tabs.profile')}
          </TabsTrigger>
          <TabsTrigger 
            value="financials" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 py-3 pb-2 transition-none"
          >
            <Wallet className="mr-2 h-4 w-4" />
            {t('tabs.financials')}
          </TabsTrigger>
          <TabsTrigger 
            value="pos" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 py-3 pb-2 transition-none"
          >
            <Calculator className="mr-2 h-4 w-4" />
            {t('tabs.pos')}
          </TabsTrigger>
          <TabsTrigger 
            value="preferences" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 py-3 pb-2 transition-none"
          >
            <MonitorCog className="mr-2 h-4 w-4" />
            {t('tabs.preferences')}
          </TabsTrigger>
          <TabsTrigger 
            value="locations" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 py-3 pb-2 transition-none"
          >
            <MapPin className="mr-2 h-4 w-4" />
            Locations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6 border-none p-0 outline-none">
          <BusinessProfileForm />
        </TabsContent>

        <TabsContent value="financials" className="mt-6 border-none p-0 outline-none">
          <FinancialSettingsForm />
        </TabsContent>

        <TabsContent value="pos" className="mt-6 border-none p-0 outline-none">
          <POSSettingsForm />
        </TabsContent>

        <TabsContent value="preferences" className="mt-6 border-none p-0 outline-none">
          <SystemPreferencesForm />
        </TabsContent>

        <TabsContent value="locations" className="mt-6 border-none p-0 outline-none">
          <LocationsSettingsForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
