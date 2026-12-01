import { TenantDetails } from '@/api/tenant';

export interface BaseCurrencyConversionResult {
  amountInBase: number;
  baseCurrency: string;
  rateUsed: number;
  missingRate: boolean;
}

/**
 * Resolves the tenant's primary base currency, defaulting gracefully to CDF.
 */
export function getTenantBaseCurrency(tenantDetails?: TenantDetails | null): string {
  return tenantDetails?.base_currency || 'CDF';
}

/**
 * Returns strictly the tenant's base currency plus secondary currencies explicitly
 * registered in settings.exchange_rates. Optionally includes an existing legacy
 * currency (e.g. during product edit) so the user can see and fix unconfigured rates.
 */
export function getTenantCurrencies(
  tenantDetails?: TenantDetails | null,
  extraInclude?: Array<string | null | undefined>
): string[] {
  const baseCurrency = getTenantBaseCurrency(tenantDetails);
  const exchangeRates = tenantDetails?.settings?.exchange_rates || {};
  const configuredSecondary = Object.entries(exchangeRates)
    .filter(([code, rate]) => Boolean(code) && Number(rate) > 0)
    .map(([code]) => code);

  const extras = (extraInclude || []).filter((c): c is string => Boolean(c && c.trim()));
  return Array.from(new Set([baseCurrency, ...configuredSecondary, ...extras]));
}

/**
 * Checks strictly whether a currency matches base_currency or has a positive
 * rate configured in tenantDetails.settings.exchange_rates.
 * Does NOT trust legacy Tenant.current_exchange_rate default (2500.00).
 */
export function hasConfiguredExchangeRate(
  currency?: string | null,
  tenantDetails?: TenantDetails | null
): boolean {
  if (!currency) return true;
  const baseCurrency = getTenantBaseCurrency(tenantDetails);
  if (currency === baseCurrency) return true;

  const exchangeRates = tenantDetails?.settings?.exchange_rates || {};
  const rate = Number(exchangeRates[currency] || 0);
  return rate > 0;
}

/**
 * Converts a monetary amount from `fromCurrency` into `tenantDetails.base_currency`
 * using `settings.exchange_rates` (where 1 secondary_currency = rate base_currency,
 * e.g. 1 USD = 2300 RWF or 1 USD = 2800 CDF).
 */
export function convertToBaseCurrency(
  amount: number | string | null | undefined,
  fromCurrency?: string | null,
  tenantDetails?: TenantDetails | null
): BaseCurrencyConversionResult {
  const baseCurrency = getTenantBaseCurrency(tenantDetails);
  const numAmount = Number(amount || 0);
  if (Number.isNaN(numAmount)) {
    return { amountInBase: 0, baseCurrency, rateUsed: 1, missingRate: false };
  }

  const srcCurrency = fromCurrency || baseCurrency;
  if (srcCurrency === baseCurrency) {
    return { amountInBase: numAmount, baseCurrency, rateUsed: 1, missingRate: false };
  }

  const exchangeRates = tenantDetails?.settings?.exchange_rates || {};
  const rate = Number(exchangeRates[srcCurrency] || 0);
  if (rate <= 0) {
    return { amountInBase: 0, baseCurrency, rateUsed: 0, missingRate: true };
  }

  return {
    amountInBase: numAmount * rate,
    baseCurrency,
    rateUsed: rate,
    missingRate: false,
  };
}

/**
 * Formats a numeric amount alongside its currency code cleanly.
 */
export function formatCurrencyAmount(
  amount: number | string | null | undefined,
  currency: string
): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return `0 ${currency}`;
  const isWhole = Math.abs(num - Math.round(num)) < 0.005;
  const formatted = num.toLocaleString(undefined, {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} ${currency}`;
}
