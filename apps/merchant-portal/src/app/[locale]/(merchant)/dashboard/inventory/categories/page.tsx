'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCategories } from '@/hooks/useCategories';
import { CategoryTable } from '@/components/features/inventory/categories/CategoryTable';
import { CategoryDialog } from '@/components/features/inventory/categories/CategoryDialog';
import { Category } from '@/api/inventory/categories';

export default function CategoriesPage() {
  const t = useTranslations('Inventory.Categories');
  const { data: categories = [], isLoading } = useCategories();

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [selectedCategory, setSelectedCategory] = React.useState<Category | null>(null);

  const handleAddCategory = () => {
    setSelectedCategory(null);
    setIsDialogOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Minimalist Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            {t('description')}
          </p>
        </div>
        <Button
          onClick={handleAddCategory}
          size="sm"
          className="h-8 rounded-md px-3 text-xs font-medium shadow-none gap-1.5"
        >
          <Plus className="size-3.5" />
          <span>{t('addCategory')}</span>
        </Button>
      </div>

      {/* Unified Categories Data Table */}
      <div className="min-h-[400px]">
        {isLoading ? (
          <div className="flex h-[400px] items-center justify-center rounded-lg border border-border/60 bg-card">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : (
          <CategoryTable
            categories={categories}
            onEdit={handleEditCategory}
          />
        )}
      </div>

      {/* Centered Minimalist Category Dialog */}
      <CategoryDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        category={selectedCategory}
      />
    </div>
  );
}
