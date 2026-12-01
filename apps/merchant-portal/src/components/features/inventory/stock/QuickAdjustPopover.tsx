'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Settings2, ArrowRightLeft, SlidersHorizontal } from 'lucide-react';
import { useAdjustStock, useTransferStock } from '@/hooks/useStocks';
import { useQuery } from '@tanstack/react-query';
import { fetchWarehouses } from '@/api/inventory/warehouses';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface QuickAdjustPopoverProps {
  variantId: string;
  warehouseId: string;
  currentQuantity: number;
}

export function QuickAdjustPopover({ variantId, warehouseId, currentQuantity }: QuickAdjustPopoverProps) {
  const t = useTranslations('Inventory.Stock');
  const [open, setOpen] = React.useState(false);
  const [adjustQty, setAdjustQty] = React.useState('');
  const [reference, setReference] = React.useState('');
  const [toWarehouse, setToWarehouse] = React.useState('');

  const adjustStock = useAdjustStock();
  const transferStock = useTransferStock();

  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const handleAdjust = () => {
    const qty = Number(adjustQty);
    if (!qty) return;

    adjustStock.mutate({
      variant_id: variantId,
      warehouse_id: warehouseId,
      quantity: qty,
      reference,
      metadata: { source: 'quick_adjust' }
    }, {
      onSuccess: () => {
        setOpen(false);
        setAdjustQty('');
        setReference('');
      }
    });
  };

  const handleTransfer = () => {
    const qty = Number(adjustQty);
    if (!qty || qty <= 0 || !toWarehouse) return;

    transferStock.mutate({
      variant_id: variantId,
      from_warehouse_id: warehouseId,
      to_warehouse_id: toWarehouse,
      quantity: qty,
      reference,
    }, {
      onSuccess: () => {
        setOpen(false);
        setAdjustQty('');
        setReference('');
        setToWarehouse('');
      }
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 shadow-none"
        >
          <SlidersHorizontal className="size-3.5" />
          <span>Adjust</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 shadow-xl border-muted rounded-xl" align="end">
        <Tabs defaultValue="adjust" className="w-full">
          <TabsList className="w-full grid grid-cols-2 rounded-none rounded-t-xl bg-muted/50 p-0 h-11">
            <TabsTrigger value="adjust" className="rounded-none data-[state=active]:bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-primary transition-all">
              <Settings2 className="h-4 w-4 mr-2" /> Adjust
            </TabsTrigger>
            <TabsTrigger value="transfer" className="rounded-none data-[state=active]:bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-primary transition-all">
              <ArrowRightLeft className="h-4 w-4 mr-2" /> Transfer
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="adjust" className="p-4 space-y-4 m-0 border-t">
            <div className="space-y-2">
              <Label className="text-xs">Quantity to Add/Remove</Label>
              <Input 
                type="number" 
                placeholder="e.g. 5 or -2" 
                value={adjustQty}
                onChange={(e) => setAdjustQty(e.target.value)}
                className="h-10"
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                New total will be: <span className="font-medium text-foreground">{currentQuantity + (Number(adjustQty) || 0)}</span>
              </p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Reason (Optional)</Label>
              <Textarea 
                placeholder="e.g. Damaged goods, found in back" 
                className="resize-none h-16 text-sm"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>
            <Button 
              className="w-full" 
              onClick={handleAdjust} 
              disabled={!adjustQty || adjustStock.isPending}
            >
              {adjustStock.isPending ? 'Saving...' : 'Apply Adjustment'}
            </Button>
          </TabsContent>

          <TabsContent value="transfer" className="p-4 space-y-4 m-0 border-t">
            <div className="space-y-2">
              <Label className="text-xs">Destination Location</Label>
              <Select value={toWarehouse} onValueChange={setToWarehouse}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select warehouse" />
                </SelectTrigger>
                <SelectContent>
                  {warehouses.filter(w => w.id !== warehouseId).map(w => (
                    <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Quantity to Transfer</Label>
              <Input 
                type="number" 
                min="1"
                max={currentQuantity}
                placeholder="e.g. 5" 
                value={adjustQty}
                onChange={(e) => setAdjustQty(e.target.value)}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Reference (Optional)</Label>
              <Input 
                placeholder="e.g. TR-2024-001" 
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="h-10"
              />
            </div>
            <Button 
              className="w-full" 
              onClick={handleTransfer} 
              disabled={!adjustQty || !toWarehouse || transferStock.isPending}
            >
              {transferStock.isPending ? 'Transferring...' : 'Transfer Stock'}
            </Button>
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
