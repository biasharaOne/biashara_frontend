'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { playScanBeep } from '@/lib/sound';
import { Input } from '@/components/ui/input';
import { Barcode, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ProductCatalog() {
  const {
    products,
    selectedCategory,
    searchQuery,
    setSearch,
    addItem,
    scanBarcode,
    isSyncingCatalog,
    isCheckoutOpen,
    lastCompletedSale,
  } = usePosStore();

  const { isAuthenticated, isLocked, posSettings, tenantContext } = useCashierAuthStore();
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const [scanNotice, setScanNotice] = React.useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const allowOutOfStock = posSettings.allow_out_of_stock;
  const allowProductClick = posSettings.allow_product_click !== false;
  const baseCurrency = tenantContext.base_currency || 'USD';

  const handleBarcodeResult = React.useCallback(
    (code: string) => {
      const res = scanBarcode(code, allowOutOfStock);
      if (res.status === 'added') {
        playScanBeep(true);
        setScanNotice({ type: 'ok', text: `Added ${res.label}` });
      } else if (res.status === 'out_of_stock') {
        playScanBeep(false);
        setScanNotice({ type: 'err', text: `${res.label} is out of stock` });
      } else {
        playScanBeep(false);
        setScanNotice({ type: 'err', text: `No product matches "${code}"` });
      }
      setTimeout(() => setScanNotice(null), 2400);
    },
    [allowOutOfStock, scanBarcode],
  );

  // Global USB / Bluetooth scanner capture
  useBarcodeScanner({
    enabled: isAuthenticated && !isLocked && !isCheckoutOpen && !lastCompletedSale,
    onScan: handleBarcodeResult,
  });

  // F2 focuses search / barcode input
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredProducts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === 'ALL' || p.category_name === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      if (p.name.toLowerCase().includes(q)) return true;
      return p.variants.some(
        (v) =>
          v.sku.toLowerCase().includes(q) ||
          (v.barcode && v.barcode.toLowerCase().includes(q)),
      );
    });
  }, [products, searchQuery, selectedCategory]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const res = scanBarcode(searchQuery.trim(), allowOutOfStock);
      if (res.status !== 'not_found') {
        e.preventDefault();
        playScanBeep(res.status === 'added');
        setScanNotice(
          res.status === 'added'
            ? { type: 'ok', text: `Added ${res.label}` }
            : { type: 'err', text: `${res.label} is out of stock` },
        );
        setSearch('');
        setTimeout(() => setScanNotice(null), 2400);
      }
    }
  };

  return (
    <section className="flex flex-1 flex-col overflow-hidden bg-background">
      {/* Search & Barcode Strip */}
      <div className="flex items-center gap-3 border-b bg-card/50 px-4 py-2.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            value={searchQuery}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search product or scan barcode (F2)..."
            className="h-9 pl-9 pr-8"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <div className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
          <Barcode className="h-4 w-4" />
          <span>{allowProductClick ? 'Scanner Ready' : 'Barcode Scan Only'}</span>
        </div>
      </div>

      {/* Scan Feedback Banner */}
      {scanNotice ? (
        <div
          className={cn(
            'border-b px-4 py-1.5 text-xs font-medium',
            scanNotice.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200',
          )}
        >
          {scanNotice.text}
        </div>
      ) : null}

      {/* Minimalist Product Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {isSyncingCatalog && products.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Syncing product catalog...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No matching products found.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.flatMap((product) =>
              product.variants.map((variant) => {
                const outOfStock = !allowOutOfStock && variant.current_stock <= 0;
                const clickBlocked = !allowProductClick || outOfStock;
                const lowStock =
                  variant.current_stock > 0 &&
                  variant.current_stock <= (variant.min_stock_alert ?? 5);
                const curr = variant.price_currency || baseCurrency;

                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={clickBlocked}
                    onClick={() => {
                      if (!allowProductClick) return;
                      const ok = addItem(product, variant, allowOutOfStock);
                      if (ok) playScanBeep(true);
                    }}
                    className={cn(
                      'flex flex-col justify-between rounded-lg border bg-card p-3 text-left transition-colors',
                      clickBlocked
                        ? 'cursor-not-allowed opacity-60'
                        : 'hover:border-primary/60 active:bg-muted/40',
                    )}
                  >
                    <div>
                      <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                        {product.name}
                      </p>
                      <p className="mt-1 truncate text-[11px] text-muted-foreground">
                        {variant.unit_of_measure || variant.name || 'Unit'} · {variant.sku}
                      </p>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between gap-2 pt-2 border-t border-border/50">
                      <span className="text-sm font-semibold tabular-nums">
                        {curr} {variant.price.toLocaleString()}
                      </span>
                      <span
                        className={cn(
                          'text-[11px] tabular-nums',
                          variant.current_stock <= 0
                            ? 'text-red-600 font-medium'
                            : lowStock
                              ? 'text-amber-600 font-medium'
                              : 'text-muted-foreground',
                        )}
                      >
                        {variant.current_stock} left
                      </span>
                    </div>
                  </button>
                );
              }),
            )}
          </div>
        )}
      </div>
    </section>
  );
}
