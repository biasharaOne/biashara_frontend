'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DataTablePaginationProps {
  page: number;
  totalCount: number;
  pageSize?: number;
  visibleCount: number;
  onPageChange: (page: number) => void;
  className?: string;
}

/**
 * Reusable pagination row for data tables.
 * Replaces inline pagination implementations in TenantsTable, UsersTable, LogTable, etc.
 */
export function DataTablePagination({
  page,
  totalCount,
  pageSize = 10,
  visibleCount,
  onPageChange,
  className,
}: DataTablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const from = Math.min((page - 1) * pageSize + 1, totalCount);
  const to = Math.min(page * pageSize, totalCount);

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 px-1',
        className,
      )}
    >
      <p className="text-xs text-muted-foreground order-2 sm:order-1">
        {totalCount === 0 ? (
          'No results'
        ) : (
          <>
            Showing <strong className="text-foreground font-medium">{from}–{to}</strong> of{' '}
            <strong className="text-foreground font-medium">{totalCount}</strong>
          </>
        )}
      </p>

      <div className="flex items-center gap-1 order-1 sm:order-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="size-8 rounded-lg"
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
        </Button>

        <div className="flex items-center px-3 py-1 text-xs font-medium text-muted-foreground border rounded-lg bg-muted/30 min-w-[80px] justify-center">
          Page {page} of {totalPages}
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(page + 1)}
          disabled={visibleCount < pageSize || page >= totalPages}
          className="size-8 rounded-lg"
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
