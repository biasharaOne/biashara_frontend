'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DeviceType, RegisteredDevice } from '@/api/devices/devices';
import {
  useCreateDevice,
  useDeleteDevice,
  useDevices,
  useUpdateDevice,
} from '@/hooks/useDevices';

export default function PosTerminalsPage() {
  const t = useTranslations('PosControl.Terminals');
  const [search, setSearch] = React.useState('');
  const [deviceTypeFilter, setDeviceTypeFilter] = React.useState<string>('ALL');
  const [dialogOpen, setDialogOpen] = React.useState(false);

  // Registration form state
  const [name, setName] = React.useState('');
  const [deviceType, setDeviceType] = React.useState<DeviceType>('POS_TABLET');
  const [macAddress, setMacAddress] = React.useState('');
  const [appVersion, setAppVersion] = React.useState('');

  const { data: devices = [], isLoading } = useDevices({
    device_type: deviceTypeFilter,
    search: search.trim() || undefined,
  });

  const createDevice = useCreateDevice();
  const updateDevice = useUpdateDevice();
  const deleteDevice = useDeleteDevice();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !macAddress.trim()) {
      toast.error(t('requiredFields'));
      return;
    }

    try {
      await createDevice.mutateAsync({
        name: name.trim(),
        device_type: deviceType,
        mac_address: macAddress.trim(),
        app_version: appVersion.trim() || undefined,
        is_active: true,
      });
      toast.success(t('registerSuccess'));
      setName('');
      setMacAddress('');
      setAppVersion('');
      setDialogOpen(false);
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { mac_address?: string[]; detail?: string } } })?.response
          ?.data?.mac_address?.[0] ||
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        t('registerError');
      toast.error(detail);
    }
  };

  const handleToggleActive = async (device: RegisteredDevice) => {
    try {
      await updateDevice.mutateAsync({
        id: device.id,
        payload: { is_active: !device.is_active },
      });
      toast.success(device.is_active ? t('disabledSuccess') : t('enabledSuccess'));
    } catch {
      toast.error(t('updateError'));
    }
  };

  const handleDelete = async (device: RegisteredDevice) => {
    try {
      await deleteDevice.mutateAsync(device.id);
      toast.success(t('deleteSuccess'));
    } catch {
      toast.error(t('deleteError'));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('title')}</h1>
          <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              {t('registerBtn')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleRegister}>
              <DialogHeader>
                <DialogTitle>{t('dialogTitle')}</DialogTitle>
                <DialogDescription>{t('dialogDesc')}</DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="device-name">{t('nameLabel')}</Label>
                  <Input
                    id="device-name"
                    placeholder={t('namePlaceholder')}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>{t('typeLabel')}</Label>
                  <Select
                    value={deviceType}
                    onValueChange={(v) => setDeviceType(v as DeviceType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="POS_TABLET">{t('types.POS_TABLET')}</SelectItem>
                      <SelectItem value="MOBILE_PHONE">{t('types.MOBILE_PHONE')}</SelectItem>
                      <SelectItem value="LOCAL_SERVER">{t('types.LOCAL_SERVER')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="device-mac">{t('macLabel')}</Label>
                  <Input
                    id="device-mac"
                    placeholder="AA:BB:CC:DD:EE:FF"
                    value={macAddress}
                    onChange={(e) => setMacAddress(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="device-version">{t('versionLabel')}</Label>
                  <Input
                    id="device-version"
                    placeholder="1.0.0"
                    value={appVersion}
                    onChange={(e) => setAppVersion(e.target.value)}
                  />
                </div>
              </div>

              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  {t('cancel')}
                </Button>
                <Button type="submit" disabled={createDevice.isPending}>
                  {createDevice.isPending ? t('saving') : t('save')}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          placeholder={t('searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs"
        />
        <Select value={deviceTypeFilter} onValueChange={setDeviceTypeFilter}>
          <SelectTrigger className="sm:w-[210px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t('allTypes')}</SelectItem>
            <SelectItem value="POS_TABLET">{t('types.POS_TABLET')}</SelectItem>
            <SelectItem value="MOBILE_PHONE">{t('types.MOBILE_PHONE')}</SelectItem>
            <SelectItem value="LOCAL_SERVER">{t('types.LOCAL_SERVER')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Terminals Table */}
      <div className="rounded-lg border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">{t('nameCol')}</th>
                <th className="px-4 py-3 font-medium">{t('typeCol')}</th>
                <th className="px-4 py-3 font-medium">{t('macCol')}</th>
                <th className="px-4 py-3 font-medium">{t('statusCol')}</th>
                <th className="px-4 py-3 font-medium">{t('lastSeenCol')}</th>
                <th className="px-4 py-3 text-right font-medium">{t('actionsCol')}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-muted-foreground">
                    {t('loading')}
                  </td>
                </tr>
              ) : devices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-muted-foreground">
                    {t('empty')}
                  </td>
                </tr>
              ) : (
                devices.map((device) => (
                  <tr key={device.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium">{device.name}</div>
                      {device.app_version ? (
                        <div className="text-xs text-muted-foreground">v{device.app_version}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {t(`types.${device.device_type}`)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {device.mac_address}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            !device.is_active
                              ? 'bg-muted-foreground/40'
                              : device.is_online
                                ? 'bg-emerald-500'
                                : 'bg-amber-500'
                          }`}
                        />
                        {!device.is_active
                          ? t('disabledStatus')
                          : device.is_online
                            ? t('onlineStatus')
                            : t('offlineStatus')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {device.last_seen_at
                        ? new Date(device.last_seen_at).toLocaleString()
                        : t('neverSeen')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleActive(device)}
                          disabled={updateDevice.isPending}
                        >
                          {device.is_active ? t('disableBtn') : t('enableBtn')}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(device)}
                          disabled={deleteDevice.isPending}
                          aria-label={t('deleteBtn')}
                        >
                          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
