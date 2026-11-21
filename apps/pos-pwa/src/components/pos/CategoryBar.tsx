'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { cn } from '@/lib/utils';
import { Layers } from 'lucide-react';

export const CATEGORIES = [
  { id: 'ALL', label: 'All Items' },
  { id: 'GROCERIES', label: 'Groceries' },
  { id: 'BEVERAGES', label: 'Beverages' },
  { id: 'SNACKS', label: 'Snacks & Bakery' },
  { id: 'HOUSEHOLD', label: 'Household & Cleaning' },
  { id: 'PERSONAL_CARE', label: 'Personal Care' },
  { id: 'ELECTRONICS', label: 'Accessories' },
];

export function CategoryBar() {
  const { selectedCategory, setCategory } = usePosStore();

  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2.5 px-6 bg-background/50 border-b border-border/70 flex items-center gap-2 select-none">
      <div className="flex items-center gap-1.5 text-muted-foreground mr-1">
        <Layers className="h-4 w-4" />
        <span className="text-xs font-semibold uppercase tracking-wider hidden sm:inline">Categories</span>
      </div>

      <div className="flex items-center gap-2">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={cn(
                'whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 active:scale-95 border',
                isActive
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-card text-foreground border-border hover:bg-secondary hover:text-secondary-foreground'
              )}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
