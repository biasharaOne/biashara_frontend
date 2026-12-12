'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PosSettings } from '@/api/devices/devices';
import { usePosSettings, useUpdatePosSettings } from '@/hooks/useDevices';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { QRCodeSVG } from 'qrcode.react';
import { formatCurrencyAmount, getTenantBaseCurrency } from '@/lib/currency';

export default function PosSettingsPage() {
  const t = useTranslations('PosControl.Settings');
  const { tenantDetails, businessProfile } = useTenantSettings();
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const { data: settings, isLoading } = usePosSettings();
  const updateSettings = useUpdatePosSettings();

  const [form, setForm] = React.useState<PosSettings>({
    paper_size: '80mm',
    receipt_header: '',
    receipt_footer: 'Merci pour votre visite !',
    show_dual_currency: true,
    allow_credit_sales: true,
    allow_discounts: true,
    allow_out_of_stock: false,
    allow_product_click: true,
  });

  React.useEffect(() => {
    if (settings) {
      setForm(settings);
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings.mutateAsync(form);
      toast.success(t('saveSuccess'));
    } catch {
      toast.error(t('saveError'));
    }
  };

  const businessName = tenantDetails?.name || 'Biashara One';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Settings Form */}
        <form onSubmit={handleSave} className="space-y-6 rounded-lg border bg-card p-5 lg:col-span-3">
          <div>
            <h2 className="text-sm font-medium">{t('receiptSectionTitle')}</h2>
            <p className="text-xs text-muted-foreground">{t('receiptSectionSub')}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>{t('paperSizeLabel')}</Label>
              <Select
                value={form.paper_size}
                onValueChange={(v) => setForm((prev) => ({ ...prev, paper_size: v as '58mm' | '80mm' }))}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="80mm">80mm (Standard)</SelectItem>
                  <SelectItem value="58mm">58mm (Compact)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="receipt-header">{t('headerNoteLabel')}</Label>
              <Input
                id="receipt-header"
                placeholder={t('headerNotePlaceholder')}
                value={form.receipt_header}
                onChange={(e) => setForm((prev) => ({ ...prev, receipt_header: e.target.value }))}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="receipt-footer">{t('footerNoteLabel')}</Label>
            <Input
              id="receipt-footer"
              placeholder={t('footerNotePlaceholder')}
              value={form.receipt_footer}
              onChange={(e) => setForm((prev) => ({ ...prev, receipt_footer: e.target.value }))}
              disabled={isLoading}
            />
          </div>

          <div className="border-t pt-4">
            <h2 className="text-sm font-medium">{t('rulesSectionTitle')}</h2>
            <p className="mb-4 text-xs text-muted-foreground">{t('rulesSectionSub')}</p>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{t('dualCurrencyLabel')}</p>
                  <p className="text-xs text-muted-foreground">{t('dualCurrencySub')}</p>
                </div>
                <Switch
                  checked={form.show_dual_currency}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, show_dual_currency: checked }))
                  }
                  disabled={isLoading}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{t('allowCreditLabel')}</p>
                  <p className="text-xs text-muted-foreground">{t('allowCreditSub')}</p>
                </div>
                <Switch
                  checked={form.allow_credit_sales}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, allow_credit_sales: checked }))
                  }
                  disabled={isLoading}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{t('allowDiscountsLabel')}</p>
                  <p className="text-xs text-muted-foreground">{t('allowDiscountsSub')}</p>
                </div>
                <Switch
                  checked={form.allow_discounts}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, allow_discounts: checked }))
                  }
                  disabled={isLoading}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{t('allowOutOfStockLabel')}</p>
                  <p className="text-xs text-muted-foreground">{t('allowOutOfStockSub')}</p>
                </div>
                <Switch
                  checked={form.allow_out_of_stock}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, allow_out_of_stock: checked }))
                  }
                  disabled={isLoading}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{t('allowProductClickLabel')}</p>
                  <p className="text-xs text-muted-foreground">{t('allowProductClickSub')}</p>
                </div>
                <Switch
                  checked={form.allow_product_click}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, allow_product_click: checked }))
                  }
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t pt-4">
            <Button type="submit" disabled={isLoading || updateSettings.isPending}>
              {updateSettings.isPending ? t('saving') : t('saveBtn')}
            </Button>
          </div>
        </form>

        {/* Minimalist Thermal Receipt Preview */}
        <div className="rounded-lg border bg-card p-5 lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-sm font-medium">{t('previewTitle')}</h2>
            <p className="text-xs text-muted-foreground">
              {t('previewSub', { size: form.paper_size })}
            </p>
          </div>

          <div
            className={`mx-auto rounded border bg-background p-4 font-mono text-xs text-foreground ${
              form.paper_size === '58mm' ? 'max-w-[230px]' : 'max-w-[290px]'
            }`}
          >
            <div className="text-center space-y-0.5">
              <p className="text-sm font-bold uppercase">{businessName}</p>
              {form.receipt_header ? (
                <p className="text-[11px] text-muted-foreground">{form.receipt_header}</p>
              ) : null}
              {businessProfile?.address ? (
                <p className="text-[11px] text-muted-foreground">{businessProfile.address}</p>
              ) : null}
              {businessProfile?.phone ? (
                <p className="text-[11px] text-muted-foreground">Tel: {businessProfile.phone}</p>
              ) : null}
              {businessProfile?.commerce_reg ? (
                <p className="text-[10px] text-muted-foreground">
                  RCCM: {businessProfile.commerce_reg}
                </p>
              ) : null}
              {businessProfile?.tax_id ? (
                <p className="text-[10px] text-muted-foreground">NIF: {businessProfile.tax_id}</p>
              ) : null}
            </div>

            <div className="my-2.5 border-t border-dashed" />

            <div className="space-y-0.5 text-[11px]">
              <div className="flex justify-between">
                <span>Receipt:</span>
                <span className="font-bold">RCP-019B7A2C</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{new Date().toLocaleDateString()} 14:30</span>
              </div>
              <div className="flex justify-between">
                <span>Cashier:</span>
                <span>Cashier 01</span>
              </div>
              <div className="flex justify-between">
                <span>Customer:</span>
                <span>Walk-in</span>
              </div>
            </div>

            <div className="my-2.5 border-t border-dashed" />

            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>1x Sucre 5Kg</span>
                <span className="font-bold">{formatCurrencyAmount(12, baseCurrency)}</span>
              </div>
              <div className="flex justify-between">
                <span>2x Huile 5L</span>
                <span className="font-bold">{formatCurrencyAmount(28, baseCurrency)}</span>
              </div>
            </div>

            <div className="my-2.5 border-t border-dashed" />

            <div className="space-y-1">
              <div className="flex justify-between text-sm font-bold">
                <span>TOTAL</span>
                <span>{formatCurrencyAmount(40, baseCurrency)}</span>
              </div>
              {form.show_dual_currency ? (
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Equiv. {baseCurrency === 'USD' ? 'CDF' : 'USD'}</span>
                  <span>{baseCurrency === 'USD' ? '100,000 CDF' : 'USD 0.02'}</span>
                </div>
              ) : null}
              <div className="flex justify-between pt-1 text-[11px]">
                <span>Paid (CASH)</span>
                <span>{formatCurrencyAmount(50, baseCurrency)}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span>Change</span>
                <span>{formatCurrencyAmount(10, baseCurrency)}</span>
              </div>
            </div>

            <div className="my-2.5 border-t border-dashed" />

            <p className="text-center text-[10px] text-muted-foreground">
              {form.receipt_footer || 'Merci pour votre visite !'}
            </p>

            <div className="mt-2.5 flex flex-col items-center gap-1 border-t border-dashed pt-2.5 text-center">
              <div className="rounded bg-white p-1">
                <QRCodeSVG
                  value="https://biashara.one/verify?type=receipt&id=SAMPLE"
                  size={form.paper_size === '58mm' ? 72 : 84}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#000000"
                />
              </div>
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                Scan to verify receipt
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
