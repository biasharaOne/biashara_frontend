'use client';

import * as React from 'react';
import { cn } from "@/lib/utils";
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useTranslations } from 'next-intl';

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Check, ChevronsUpDown, Plus, Trash2 } from 'lucide-react';

const CurrencySelector = ({ field, t }: { field: any, t: any }) => {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const STANDARD_CURRENCIES = ["USD", "CDF", "EUR", "XAF", "XOF", "KES", "ZAR", "RWF", "TZS", "UGX"];
  const allCurrencies = Array.from(new Set([...STANDARD_CURRENCIES, field.value?.toUpperCase()])).filter(Boolean);

  const filteredCurrencies = allCurrencies.filter(c => {
    const label = STANDARD_CURRENCIES.includes(c) ? t(`currencies.${c}`) : `${c} - Custom`;
    return c.toLowerCase().includes(search.toLowerCase()) || label.toLowerCase().includes(search.toLowerCase());
  });

  const showCreate = search.length >= 2 && !allCurrencies.includes(search.toUpperCase());

  const getCurrencyLabel = (c: string) => {
    if (!c) return "";
    if (STANDARD_CURRENCIES.includes(c)) {
      return t(`currencies.${c}`);
    }
    return `${c} - Custom`;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-full justify-between font-normal h-8 text-xs rounded-md border-border/60"
        )}
        role="combobox"
        aria-expanded={open}
      >
        <span className="truncate">{field.value ? getCurrencyLabel(field.value) : t('currencyPlaceholder')}</span>
        <ChevronsUpDown className="ml-1.5 size-3.5 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('currencyPlaceholder')}
            value={search}
            onValueChange={setSearch}
            className="h-8 text-xs"
          />
          <CommandList>
            <CommandEmpty>
              {search.length >= 2 ? (
                <div
                  className="px-2 py-2 text-xs cursor-pointer hover:bg-muted flex items-center"
                  onClick={() => {
                    field.onChange(search.toUpperCase());
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <Plus className="mr-2 size-3.5" />
                  Create "{search.toUpperCase()}"
                </div>
              ) : (
                <span className="text-xs text-muted-foreground p-2 block">No currency found.</span>
              )}
            </CommandEmpty>
            <CommandGroup>
              {filteredCurrencies.map((c) => (
                <CommandItem
                  key={c}
                  value={c}
                  onSelect={() => {
                    field.onChange(c);
                    setOpen(false);
                    setSearch("");
                  }}
                  className="text-xs cursor-pointer"
                >
                  <Check
                    className={cn(
                      "mr-2 size-3.5",
                      field.value === c ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {getCurrencyLabel(c)}
                </CommandItem>
              ))}
              {showCreate && filteredCurrencies.length > 0 && (
                <CommandItem
                  onSelect={() => {
                    field.onChange(search.toUpperCase());
                    setOpen(false);
                    setSearch("");
                  }}
                  className="text-xs cursor-pointer"
                >
                  <Plus className="mr-2 size-3.5" />
                  Create "{search.toUpperCase()}"
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export function FinancialSettingsForm() {
  const { tenantDetails, updateSettings, isUpdatingSettings } = useTenantSettings();
  const t = useTranslations('Settings.financials');

  const formSchema = z.object({
    base_currency: z.string().min(2, "Currency code must be at least 2 characters"),
    tax_mode: z.enum(['inclusive', 'exclusive']),
    tax_rate_percent: z.number().min(0).max(100),
    exchange_rates: z.array(
      z.object({
        currency: z.string().min(2, "Currency code must be at least 2 characters"),
        rate: z.number().min(0.000001),
      })
    )
  });

  type FinancialFormValues = z.infer<typeof formSchema>;

  const form = useForm<FinancialFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      base_currency: tenantDetails?.base_currency || 'USD',
      tax_mode: (tenantDetails?.settings?.tax_mode as 'inclusive' | 'exclusive') || 'exclusive',
      tax_rate_percent: tenantDetails?.settings?.tax_rate_percent || 0,
      exchange_rates: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "exchange_rates",
  });

  React.useEffect(() => {
    if (tenantDetails) {
      const rates = tenantDetails.settings?.exchange_rates || {};
      const ratesArray = Object.entries(rates).map(([currency, rate]) => ({
        currency,
        rate: Number(rate),
      }));

      form.reset({
        base_currency: tenantDetails.base_currency || 'USD',
        tax_mode: (tenantDetails.settings?.tax_mode as 'inclusive' | 'exclusive') || 'exclusive',
        tax_rate_percent: tenantDetails.settings?.tax_rate_percent || 0,
        exchange_rates: ratesArray,
      });
    }
  }, [tenantDetails, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const ratesObject = values.exchange_rates.reduce((acc, curr) => {
      acc[curr.currency] = curr.rate;
      return acc;
    }, {} as Record<string, number>);

    const newSettings = {
      ...tenantDetails?.settings,
      tax_mode: values.tax_mode,
      tax_rate_percent: values.tax_rate_percent,
      exchange_rates: ratesObject
    };

    updateSettings({
      base_currency: values.base_currency,
      settings: newSettings,
    });
  };

  return (
    <Card className="rounded-lg border border-border/60 bg-card overflow-hidden">
      <CardHeader className="p-4 sm:p-5 border-b border-border/40">
        <CardTitle className="text-sm font-semibold">{t('title')}</CardTitle>
        <CardDescription className="text-xs text-muted-foreground mt-0.5">
          {t('description')}
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="p-4 sm:p-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
              <FormField
                control={form.control}
                name="base_currency"
                render={({ field }) => (
                  <FormItem className="space-y-1.5 sm:col-span-2">
                    <FormLabel className="text-xs font-medium">{t('currency')}</FormLabel>
                    <div className="max-w-xs">
                      <CurrencySelector field={field} t={t} />
                    </div>
                    <FormDescription className="text-[11px] text-muted-foreground/70">
                      {t('currencyDesc')}
                    </FormDescription>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tax_mode"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium">{t('taxMode')}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full h-8 text-xs rounded-md border-border/60">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="inclusive" className="text-xs">{t('taxInclusive')}</SelectItem>
                        <SelectItem value="exclusive" className="text-xs">{t('taxExclusive')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription className="text-[11px] text-muted-foreground/70">
                      {t('taxModeDesc')}
                    </FormDescription>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tax_rate_percent"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium">{t('taxRate')}</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.01" 
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value === '' ? 0 : parseFloat(e.target.value))}
                        className="h-8 text-xs rounded-md border-border/60" 
                      />
                    </FormControl>
                    <FormDescription className="text-[11px] text-muted-foreground/70">
                      {t('taxRateDesc')}
                    </FormDescription>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-3 pt-4 border-t border-border/40 max-w-2xl">
              <div>
                <h4 className="text-xs font-medium text-foreground">{t('exchangeRates')}</h4>
                <p className="text-[11px] text-muted-foreground/70">{t('exchangeRatesDesc')}</p>
              </div>

              {fields.map((field, index) => {
                const baseCurr = form.watch('base_currency') || 'CDF';
                const rowCurrency = form.watch(`exchange_rates.${index}.currency`);
                const rowRate = form.watch(`exchange_rates.${index}.rate`);

                return (
                <div
                  key={field.id}
                  className="space-y-1.5 p-2.5 bg-muted/20 rounded-md border border-border/40"
                >
                  <div className="flex items-center gap-3">
                    <FormField
                      control={form.control}
                      name={`exchange_rates.${index}.currency`}
                      render={({ field: subField }) => (
                        <div className="w-[150px] shrink-0">
                          <CurrencySelector field={subField} t={t} />
                        </div>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`exchange_rates.${index}.rate`}
                      render={({ field: subField }) => (
                        <div className="flex-1">
                          <Input 
                            type="number" 
                            step="0.000001" 
                            placeholder="Rate" 
                            value={subField.value}
                            onChange={(e) => subField.onChange(e.target.value === '' ? 0 : parseFloat(e.target.value))}
                            className="h-8 text-xs rounded-md border-border/60"
                          />
                        </div>
                      )}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:bg-destructive/10"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                  {rowCurrency && Number(rowRate) > 0 && (
                    <p className="text-[11px] text-muted-foreground pl-0.5">
                      1 {baseCurr} = {Number(rowRate).toLocaleString(undefined, { maximumFractionDigits: 6 })} {rowCurrency}
                    </p>
                  )}
                </div>
                );
              })}

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2.5 text-xs font-medium rounded-md border-border/60"
                onClick={() => append({ currency: "", rate: 1 })}
              >
                <Plus className="mr-1.5 size-3.5" />
                <span>{t('addCurrency')}</span>
              </Button>
            </div>
          </CardContent>
          <CardFooter className="px-4 py-3 sm:px-5 bg-muted/15 border-t border-border/40 flex items-center justify-between">
            <p className="text-[11px] text-muted-foreground">Currency and tax parameters apply across catalog and POS transactions.</p>
            <Button type="submit" size="sm" disabled={isUpdatingSettings} className="h-8 px-3 text-xs font-medium rounded-md">
              {isUpdatingSettings ? t('saving') : t('save')}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
