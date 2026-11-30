'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { StockMovement } from '@/api/inventory/movements';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowDownLeft, ArrowRightLeft, ArrowUpRight, FileText, ShoppingCart, Activity } from 'lucide-react';

interface MovementsLedgerProps {
  movements: StockMovement[];
}

export function MovementsLedger({ movements }: MovementsLedgerProps) {
  const t = useTranslations('Inventory.Movements');

  if (!movements.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center rounded-lg border border-dashed border-border/60 bg-muted/10">
        <div className="size-10 rounded-md bg-muted/60 flex items-center justify-center mb-3">
          <Activity className="size-5 text-muted-foreground" />
        </div>
        <h3 className="text-sm font-medium text-foreground">No movements found</h3>
        <p className="text-xs text-muted-foreground mt-1 max-w-sm">
          Once stock is received, transferred, or sold, it will be recorded here.
        </p>
      </div>
    );
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'RECEIPT': return <ArrowDownLeft className="h-4 w-4 text-green-500" />;
      case 'TRANSFER': return <ArrowRightLeft className="h-4 w-4 text-blue-500" />;
      case 'SALE': return <ShoppingCart className="h-4 w-4 text-orange-500" />;
      case 'RETURN': return <ArrowUpRight className="h-4 w-4 text-purple-500" />;
      case 'ADJUSTMENT': return <FileText className="h-4 w-4 text-yellow-500" />;
      default: return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'RECEIPT': return 'bg-green-500/10 text-green-600 hover:bg-green-500/20';
      case 'TRANSFER': return 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20';
      case 'SALE': return 'bg-orange-500/10 text-orange-600 hover:bg-orange-500/20';
      case 'RETURN': return 'bg-purple-500/10 text-purple-600 hover:bg-purple-500/20';
      case 'ADJUSTMENT': return 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20';
      default: return 'bg-muted text-muted-foreground hover:bg-muted/80';
    }
  };

  return (
    <div className="rounded-lg border border-border/60 bg-card shadow-none overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-medium">Type</TableHead>
              <TableHead className="font-medium">Product / SKU</TableHead>
              <TableHead className="font-medium text-right">Qty</TableHead>
              <TableHead className="hidden md:table-cell font-medium">Locations</TableHead>
              <TableHead className="hidden lg:table-cell font-medium">User</TableHead>
              <TableHead className="hidden sm:table-cell font-medium">Reference</TableHead>
              <TableHead className="text-right font-medium">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {movements.map((movement) => {
              const qty = Number(movement.quantity);
              // Format sign based on movement type (roughly)
              const sign = (movement.type === 'RECEIPT' || movement.type === 'RETURN') ? '+' : 
                           (movement.type === 'SALE') ? '-' : 
                           (qty > 0 ? '+' : ''); // Adjustments can be negative

              return (
                <TableRow key={movement.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell>
                    <Badge variant="secondary" className={`font-medium ${getTypeColor(movement.type)}`}>
                      <span className="flex items-center gap-1.5">
                        {getTypeIcon(movement.type)}
                        {movement.type}
                      </span>
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    <span className="block truncate max-w-[200px]">{movement.variant_sku}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={`font-semibold ${qty > 0 && ['RECEIPT', 'RETURN'].includes(movement.type) ? 'text-green-600' : qty < 0 || movement.type === 'SALE' ? 'text-red-600' : ''}`}>
                      {sign}{qty}
                    </span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                    {movement.type === 'TRANSFER' ? (
                      <span className="flex items-center gap-1">
                        <span className="truncate max-w-[100px]" title="From Warehouse">{movement.from_warehouse}</span>
                        <ArrowRightLeft className="h-3 w-3" />
                        <span className="truncate max-w-[100px]" title="To Warehouse">{movement.to_warehouse}</span>
                      </span>
                    ) : (
                      <span className="truncate max-w-[200px]">
                        {movement.to_warehouse || movement.from_warehouse || '-'}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                    {movement.user_name || '-'}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-sm text-muted-foreground font-mono">
                    {movement.reference || '-'}
                  </TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground">
                    <div className="flex flex-col items-end">
                      <span>{new Date(movement.created_at).toLocaleDateString()}</span>
                      <span className="text-xs">{new Date(movement.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
