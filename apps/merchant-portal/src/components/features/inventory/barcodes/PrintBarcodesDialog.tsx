'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Printer, Sparkles, Check, Settings2, Copy, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Product, EntityId } from '@/api/inventory/products';
import { renderBarcodeSvg } from '@/lib/barcode';
import { useTenantSettings } from '@/hooks/useTenantSettings';

interface PrintBarcodesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  products: Product[];
}

type PrintFormat = 'thermal_50x30' | 'thermal_40x28' | 'a4_sheet_24';

interface ProductPrintItem {
  id: EntityId;
  name: string;
  barcode: string;
  price: string | number;
  printCount: number;
}

export function PrintBarcodesDialog({ open, onOpenChange, products }: PrintBarcodesDialogProps) {
  const t = useTranslations('Inventory.Products');
  const { tenantDetails } = useTenantSettings();
  const shopName = tenantDetails?.name || 'Falcon Store';

  const [format, setFormat] = React.useState<PrintFormat>('thermal_50x30');
  const [includePrice, setIncludePrice] = React.useState(true);
  const [includeShopName, setIncludeShopName] = React.useState(true);
  const [items, setItems] = React.useState<ProductPrintItem[]>([]);

  // Synchronize items when products change
  React.useEffect(() => {
    if (products && products.length > 0) {
      setItems(
        products.map((p) => {
          const firstVariant = p.variants?.[0];
          const rawCode = firstVariant?.barcode || firstVariant?.sku || `SKU-${p.id}`;
          const currency =
            (firstVariant as any)?.price_currency ||
            (firstVariant?.attributes?.currency as string) ||
            'CDF';
          const priceNum = Number(firstVariant?.price || 0);
          const formattedPrice = `${
            isNaN(priceNum) ? firstVariant?.price : priceNum.toLocaleString()
          } ${currency}`;

          return {
            id: p.id,
            name: p.name,
            barcode: rawCode,
            price: formattedPrice,
            printCount: Math.max(
              1,
              Math.min(Number(firstVariant?.stock_quantity ?? firstVariant?.total_stock ?? 10), 50)
            ),
          };
        })
      );
    }
  }, [products, open]);

  const updateItemCount = (id: EntityId, count: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, printCount: Math.max(1, count) } : item))
    );
  };

  const handlePrint = () => {
    window.print();
  };

  // Compile total labels to print
  const totalLabels = items.reduce((sum, item) => sum + item.printCount, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[88vh] flex flex-col p-0 overflow-hidden rounded-lg border border-border/60">
        <DialogHeader className="p-5 border-b border-border/40 shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-base font-semibold tracking-tight text-foreground flex items-center gap-2">
                <Printer className="size-4 text-primary" />
                <span>Print Barcode Labels</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Generate printable barcode stickers for your physical shelves and merchandise.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Configuration Bar */}
        <div className="p-4 bg-muted/20 border-b border-border/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-medium text-foreground">Label Format:</span>
            <Select value={format} onValueChange={(val: PrintFormat) => setFormat(val)}>
              <SelectTrigger className="h-8 text-xs w-[210px] rounded-md bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-md">
                <SelectItem value="thermal_50x30" className="text-xs">
                  Thermal Roll (50mm × 30mm)
                </SelectItem>
                <SelectItem value="thermal_40x28" className="text-xs">
                  Thermal Roll (40mm × 28mm)
                </SelectItem>
                <SelectItem value="a4_sheet_24" className="text-xs">
                  A4 Sticker Sheet (24-up Grid)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <Switch checked={includePrice} onCheckedChange={setIncludePrice} />
              <span className="text-muted-foreground">Show Price</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <Switch checked={includeShopName} onCheckedChange={setIncludeShopName} />
              <span className="text-muted-foreground">Store Name</span>
            </label>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Product Quantities Selector */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-foreground">
              Selected Products ({items.length}) · Total Labels: {totalLabels}
            </h4>
            <div className="divide-y divide-border/40 border border-border/50 rounded-lg overflow-hidden bg-background">
              {items.map((item) => (
                <div key={item.id} className="p-3 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">
                      Barcode: {item.barcode} · Price: {item.price}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-muted-foreground">Copies:</span>
                    <Input
                      type="number"
                      min="1"
                      max="500"
                      value={item.printCount}
                      onChange={(e) => updateItemCount(item.id, parseInt(e.target.value, 10) || 1)}
                      className="h-7.5 w-16 text-xs text-center rounded-md"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Printable Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-foreground">Live Sticker Preview</h4>
              <span className="text-[11px] text-muted-foreground">
                Format: {format === 'a4_sheet_24' ? 'A4 3x8 Sheet' : 'Thermal Label Roll'}
              </span>
            </div>

            <div
              id="printable-barcode-sheet"
              className={`p-4 bg-muted/10 border border-dashed border-border/60 rounded-lg ${
                format === 'a4_sheet_24'
                  ? 'grid grid-cols-2 sm:grid-cols-3 gap-3'
                  : 'flex flex-wrap gap-3 justify-center'
              }`}
            >
              {items.map((item) =>
                Array.from({ length: Math.min(item.printCount, 12) }).map((_, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="label-sticker bg-white text-black p-2 rounded-md border border-gray-200 shadow-xs flex flex-col items-center justify-between text-center select-none"
                    style={{
                      width: format === 'thermal_40x28' ? '150px' : '180px',
                      height: format === 'thermal_40x28' ? '95px' : '110px',
                    }}
                  >
                    {includeShopName && (
                      <span className="text-[9px] font-semibold uppercase tracking-wider text-gray-700 truncate max-w-full">
                        {shopName}
                      </span>
                    )}
                    <span className="text-[10px] font-medium leading-tight line-clamp-1 max-w-full px-1">
                      {item.name}
                    </span>
                    <div
                      className="my-0.5"
                      dangerouslySetInnerHTML={{
                        __html: renderBarcodeSvg(item.barcode, {
                          height: format === 'thermal_40x28' ? 28 : 34,
                          barWidth: 1.1,
                          showText: true,
                          quietZone: 4,
                        }),
                      }}
                    />
                    {includePrice && (
                      <span className="text-[11px] font-bold text-gray-900 tracking-tight">
                        {item.price}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
            {totalLabels > 12 && (
              <p className="text-[11px] text-muted-foreground text-center italic">
                Showing preview of 12 labels (All {totalLabels} will be printed).
              </p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border/40 bg-muted/20 shrink-0 flex justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-xs rounded-md"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-8 text-xs rounded-md font-medium gap-1.5"
            onClick={handlePrint}
            disabled={items.length === 0}
          >
            <Printer className="size-3.5" />
            <span>Print {totalLabels} Labels</span>
          </Button>
        </div>

        {/* Print Stylesheet Scoped to window.print() */}
        <style jsx global>{`
          @media print {
            body * {
              visibility: hidden;
            }
            #printable-barcode-sheet,
            #printable-barcode-sheet * {
              visibility: visible;
            }
            #printable-barcode-sheet {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              margin: 0;
              padding: 0;
              background: transparent !important;
              border: none !important;
            }
            .label-sticker {
              page-break-inside: avoid;
              break-inside: avoid;
              border: 1px solid #ddd !important;
              margin: 4px;
            }
            @page {
              size: auto;
              margin: 5mm;
            }
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}
