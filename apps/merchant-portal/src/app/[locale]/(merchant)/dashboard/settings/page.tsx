'use client';

import * as React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Store, Wallet, Calculator, Settings, MonitorCog, User } from 'lucide-react';
import { BusinessProfileForm } from './components/BusinessProfileForm';
import { UserProfileForm } from './components/UserProfileForm';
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
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-x-hidden">
      <div className="max-w-5xl mx-auto space-y-6 p-4 md:p-8 pt-6">
      <PageHeader 
        title={t('title')} 
        description={t('description')}
        icon={Settings}
      />

      <Tabs value={activeTab} onValueChange={(v) => {
        setActiveTab(v);
        window.history.pushState(null, '', `#${v}`);
      }} className="space-y-6">
        <TabsList className="bg-transparent border-b border-border w-full justify-start rounded-none p-0 h-auto gap-6 flex-row flex-nowrap overflow-x-auto no-scrollbar whitespace-nowrap mb-6">
          <TabsTrigger 
            value="personal" 
            className="text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 py-3 transition-colors"
          >
            <User className="mr-2 h-4 w-4" />
            {t('tabs.personal')}
          </TabsTrigger>
          <TabsTrigger 
            value="profile" 
            className="text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 py-3 transition-colors"
          >
            <Store className="mr-2 h-4 w-4" />
            {t('tabs.profile')}
          </TabsTrigger>
          <TabsTrigger 
            value="financials" 
            className="text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 py-3 transition-colors"
          >
            <Wallet className="mr-2 h-4 w-4" />
            {t('tabs.financials')}
          </TabsTrigger>
          <TabsTrigger 
            value="pos" 
            className="text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 py-3 transition-colors"
          >
            <Calculator className="mr-2 h-4 w-4" />
            {t('tabs.pos')}
          </TabsTrigger>
          <TabsTrigger 
            value="preferences" 
            className="text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 py-3 transition-colors"
          >
            <MonitorCog className="mr-2 h-4 w-4" />
            {t('tabs.preferences')}
          </TabsTrigger>
          <TabsTrigger 
            value="locations" 
            className="text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 py-3 transition-colors"
          >
            <MapPin className="mr-2 h-4 w-4" />
            {t('tabs.locations')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="mt-6 border-none p-0 outline-none">
          <UserProfileForm />
        </TabsContent>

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
    </div>
  );
}
