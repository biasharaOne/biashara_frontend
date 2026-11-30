'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Plus, FolderTree } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { useCategories } from '@/hooks/useCategories';
import { CategoryTable } from '@/components/features/inventory/categories/CategoryTable';
import { CategoryFormSheet } from '@/components/features/inventory/categories/CategoryFormSheet';
import { Category } from '@/api/inventory/categories';

export default function CategoriesPage() {
  const t = useTranslations('Inventory.Categories');
  const { data: categories = [], isLoading } = useCategories();
  
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [selectedCategory, setSelectedCategory] = React.useState<Category | null>(null);

  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');

  const handleAddCategory = () => {
    setSelectedCategory(null);
    setIsSheetOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category);
    setIsSheetOpen(true);
  };

  const filteredCategories = categories.filter((cat) => {
    const matchesSearch = cat.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          cat.slug.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
                          (statusFilter === 'active' && cat.is_active) || 
                          (statusFilter === 'inactive' && !cat.is_active);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
        icon={FolderTree}
        actions={
          <Button onClick={handleAddCategory}>
            <Plus className="mr-2 h-4 w-4" />
            {t('addCategory')}
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 mt-6">
        <div className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="flex h-10 w-full sm:w-[180px] rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div className="flex h-[400px] items-center justify-center rounded-lg border border-border/60 bg-card">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : (
          <CategoryTable 
            categories={filteredCategories} 
            onEdit={handleEditCategory} 
          />
        )}
      </div>

      <CategoryFormSheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        category={selectedCategory}
      />
    </div>
  );
}
