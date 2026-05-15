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
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function SystemSettingsPage() {
  const t = useTranslations('SystemAdminSidebar');
  const [isSaving, setIsSaving] = React.useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('System settings updated successfully');
    }, 1000);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6 sm:p-10">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
            <Settings className="size-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Platform Governance
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Configure global platform parameters, security, and orchestrations.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="default"
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="gap-2 rounded-full shadow-lg transition-all px-6"
          >
            {isSaving ? <RefreshCcw className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save Changes
          </Button>
        </div>
      </div>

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
            <Card className="rounded-2xl border-none shadow-sm bg-card/50 backdrop-blur-sm">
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
                  <Switch />
                </div>
                <Separator className="bg-border/50" />
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label className="text-sm font-bold">Public Registration</Label>
                    <p className="text-xs text-muted-foreground">Allow new organizations to register through the public portal.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-none shadow-sm bg-card/50 backdrop-blur-sm">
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
                  <Input placeholder="USD" className="rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label>Support Email Alias</Label>
                  <Input placeholder="support@boutika.io" className="rounded-xl" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 outline-none">
          <Card className="rounded-2xl border-none shadow-sm bg-card/50 backdrop-blur-sm max-w-2xl">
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
                <Switch defaultChecked />
              </div>
              <Separator className="bg-border/50" />
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-bold">Session IP Locking</Label>
                  <p className="text-xs text-muted-foreground">Invalidate sessions if the actor's IP address changes.</p>
                </div>
                <Switch />
              </div>
              <div className="space-y-2 pt-4">
                <Label>Admin Password Expiry (Days)</Label>
                <Input type="number" defaultValue={90} className="rounded-xl max-w-[200px]" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6 outline-none">
          <Card className="rounded-2xl border-none shadow-sm bg-card/50 backdrop-blur-sm max-w-2xl">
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
                <Input placeholder="alerts@boutika.io" className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Slack Webhook URL</Label>
                <Input placeholder="https://hooks.slack.com/services/..." className="rounded-xl" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
