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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  // Merge standard currencies with the current custom value if it exists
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
          "w-full justify-between font-normal"
        )}
        role="combobox"
        aria-expanded={open}
      >
        {field.value ? getCurrencyLabel(field.value) : t('currencyPlaceholder')}
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('currencyPlaceholder')}
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>
              {search.length >= 2 ? (
                <div
                  className="px-2 py-3 text-sm cursor-pointer hover:bg-muted flex items-center"
                  onClick={() => {
                    field.onChange(search.toUpperCase());
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create "{search.toUpperCase()}"
                </div>
              ) : (
                "No currency found."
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
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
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
                >
                  <Plus className="mr-2 h-4 w-4" />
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
    tax_rate_percent: z.coerce.number().min(0).max(100),
    exchange_rates: z.array(
      z.object({
        currency: z.string().min(2, "Currency code must be at least 2 characters"),
        rate: z.coerce.number().min(0.000001),
      })
    )
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      base_currency: '',
      tax_mode: 'inclusive',
      tax_rate_percent: 0,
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
      const exchangeRatesArray = Object.entries(rates).map(([currency, rate]) => ({
        currency,
        rate: Number(rate)
      }));

      form.reset({
        base_currency: tenantDetails.base_currency || '',
        tax_mode: tenantDetails.settings?.tax_mode || 'inclusive',
        tax_rate_percent: tenantDetails.settings?.tax_rate_percent || 0,
        exchange_rates: exchangeRatesArray,
      });
    }
  }, [tenantDetails, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // Convert array back to object
    const ratesObject: Record<string, number> = {};
    values.exchange_rates.forEach(item => {
      ratesObject[item.currency.toUpperCase()] = item.rate;
    });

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
    <Card className="border-0 p-4 md:p-8 lg:p-12 shadow-none">
      <CardHeader className="px-0">
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>
          {t('description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="base_currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('currency')}</FormLabel>
                    <CurrencySelector field={field} t={t} />
                    <FormDescription>
                      {t('currencyDesc')}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="tax_mode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('taxMode')}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full h-10 truncate text-left">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="inclusive">{t('taxInclusive')}</SelectItem>
                        <SelectItem value="exclusive">{t('taxExclusive')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      {t('taxModeDesc')}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tax_rate_percent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('taxRate')}</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormDescription>
                      {t('taxRateDesc')}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div>
                <h3 className="text-lg font-medium">{t('exchangeRates')}</h3>
                <p className="text-sm text-muted-foreground">{t('exchangeRatesDesc')}</p>
              </div>

              {fields.map((field, index) => (
                <div 
                  key={field.id} 
                  className="flex flex-col sm:flex-row items-start gap-4 p-4 sm:p-0 bg-muted/40 sm:bg-transparent rounded-lg sm:rounded-none relative border sm:border-0"
                >
                  <FormField
                    control={form.control}
                    name={`exchange_rates.${index}.currency`}
                    render={({ field: subField }) => (
                      <FormItem className="w-full sm:flex-1">
                        <FormLabel className="sm:hidden text-xs text-muted-foreground">Currency</FormLabel>
                        <CurrencySelector field={subField} t={t} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`exchange_rates.${index}.rate`}
                    render={({ field: subField }) => (
                      <FormItem className="w-full sm:flex-1">
                        <FormLabel className="sm:hidden text-xs text-muted-foreground">Exchange Rate</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.000001" placeholder="Exchange Rate" {...subField} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 sm:static text-destructive hover:bg-destructive/10"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => append({ currency: "", rate: 1 })}
              >
                <Plus className="mr-2 h-4 w-4" />
                {t('addCurrency')}
              </Button>
            </div>

            <Button type="submit" disabled={isUpdatingSettings} className="w-full sm:w-auto">
              {isUpdatingSettings ? t('saving') : t('save')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
