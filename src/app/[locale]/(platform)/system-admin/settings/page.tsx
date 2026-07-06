'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  Settings, 
  Shield, 
  Bell, 
  Globe, 
  Lock, 
  Mail, 
  Save, 
  RefreshCcw,
  Layout
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/shared/PageHeader';
import { useSystemSettings, SystemSettings } from '@/hooks/useSystemSettings';

export default function SystemSettingsPage() {
  const t = useTranslations('SystemAdminSidebar');
  const { settings, isLoading, isError, updateSettings } = useSystemSettings();
  
  // Local state for form values
  const [formData, setFormData] = React.useState<SystemSettings | null>(null);

  // Sync server state to local state when loaded
  React.useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleSave = () => {
    if (formData) {
      updateSettings.mutate(formData);
    }
  };

  const updateField = (field: keyof SystemSettings, value: any) => {
    setFormData(prev => prev ? { ...prev, [field]: value } : null);
  };

  if (isLoading || !formData) {
    return (
      <div className="space-y-6">
        <div className="h-20 w-full animate-pulse rounded-xl bg-muted/50" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="h-64 w-full animate-pulse rounded-2xl bg-muted/50" />
          <div className="h-64 w-full animate-pulse rounded-2xl bg-muted/50" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={Settings}
        title="Platform Governance"
        description="Configure global platform parameters, security, and orchestrations."
        actions={
          <Button
            variant="default"
            size="sm"
            onClick={handleSave}
            disabled={updateSettings.isPending}
            className="gap-2 transition-all"
          >
            {updateSettings.isPending ? <RefreshCcw className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save Changes
          </Button>
        }
      />

      <Tabs defaultValue="general" className="space-y-8">
        <TabsList className="bg-background border p-1 rounded-full w-fit">
          <TabsTrigger value="general" className="rounded-full px-6 gap-2">
            <Globe className="size-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-full px-6 gap-2">
            <Shield className="size-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-full px-6 gap-2">
            <Bell className="size-4" />
            Notifications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="rounded-xl border shadow-sm bg-card">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Layout className="size-5 text-blue-500" />
                  Platform Status
                </CardTitle>
                <CardDescription>Control the availability of the entire platform.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label className="text-sm font-bold">Maintenance Mode</Label>
                    <p className="text-xs text-muted-foreground">Disable frontend access for all tenants during maintenance.</p>
                  </div>
                  <Switch 
                    checked={formData.maintenance_mode}
                    onCheckedChange={(checked) => updateField('maintenance_mode', checked)}
                  />
                </div>
                <Separator className="bg-border/50" />
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label className="text-sm font-bold">Public Registration</Label>
                    <p className="text-xs text-muted-foreground">Allow new organizations to register through the public portal.</p>
                  </div>
                  <Switch 
                    checked={formData.public_registration}
                    onCheckedChange={(checked) => updateField('public_registration', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-xl border shadow-sm bg-card">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Globe className="size-5 text-emerald-500" />
                  Regional Settings
                </CardTitle>
                <CardDescription>Default settings for new tenants.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Default Platform Currency</Label>
                  <Input 
                    value={formData.default_currency}
                    onChange={(e) => updateField('default_currency', e.target.value)}
                    placeholder="USD" 
                    className="rounded-lg" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Support Email Alias</Label>
                  <Input 
                    value={formData.support_email}
                    onChange={(e) => updateField('support_email', e.target.value)}
                    placeholder="support@biashara.io" 
                    className="rounded-lg" 
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 outline-none">
          <Card className="rounded-xl border shadow-sm bg-card max-w-2xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lock className="size-5 text-orange-500" />
                Access Control
              </CardTitle>
              <CardDescription>Global security policies for all administrative accounts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-bold">Force MFA for Admins</Label>
                  <p className="text-xs text-muted-foreground">Require Multi-Factor Authentication for all staff accounts.</p>
                </div>
                <Switch 
                  checked={formData.force_mfa_admins}
                  onCheckedChange={(checked) => updateField('force_mfa_admins', checked)}
                />
              </div>
              <Separator className="bg-border/50" />
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-bold">Session IP Locking</Label>
                  <p className="text-xs text-muted-foreground">Invalidate sessions if the actor's IP address changes.</p>
                </div>
                <Switch 
                  checked={formData.session_ip_locking}
                  onCheckedChange={(checked) => updateField('session_ip_locking', checked)}
                />
              </div>
              <div className="space-y-2 pt-4">
                <Label>Admin Password Expiry (Days)</Label>
                <Input 
                  type="number" 
                  value={formData.admin_password_expiry_days}
                  onChange={(e) => updateField('admin_password_expiry_days', parseInt(e.target.value) || 0)}
                  className="rounded-lg max-w-[200px]" 
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6 outline-none">
          <Card className="rounded-xl border shadow-sm bg-card max-w-2xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mail className="size-5 text-indigo-500" />
                Infrastructure Alerts
              </CardTitle>
              <CardDescription>Where should the platform send critical infrastructure alerts?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Primary Alert Email</Label>
                <Input 
                  value={formData.primary_alert_email}
                  onChange={(e) => updateField('primary_alert_email', e.target.value)}
                  placeholder="alerts@biashara.io" 
                  className="rounded-lg" 
                />
              </div>
              <div className="space-y-2">
                <Label>Slack Webhook URL</Label>
                <Input 
                  value={formData.slack_webhook_url}
                  onChange={(e) => updateField('slack_webhook_url', e.target.value)}
                  placeholder="https://hooks.slack.com/services/..." 
                  className="rounded-lg" 
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
