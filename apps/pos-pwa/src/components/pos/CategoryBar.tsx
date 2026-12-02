'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { cn } from '@/lib/utils';

export function CategoryBar() {
  const { categories, selectedCategory, setCategory, products } = usePosStore();

  return (
    <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-b bg-background px-4 py-2">
      <button
        type="button"
        onClick={() => setCategory('ALL')}
        className={cn(
          'shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
          selectedCategory === 'ALL'
            ? 'bg-primary text-primary-foreground'
            : 'border bg-card text-muted-foreground hover:text-foreground',
        )}
      >
        All ({products.length})
      </button>

      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          onClick={() => setCategory(cat.id)}
          className={cn(
            'shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
            selectedCategory === cat.id
              ? 'bg-primary text-primary-foreground'
              : 'border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          {cat.name} ({cat.count})
        </button>
      ))}
    </div>
  );
}
