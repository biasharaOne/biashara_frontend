'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Category } from '@/api/inventory/categories';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { useDeleteCategory } from '@/hooks/useCategories';

interface CategoryTableProps {
  categories: Category[];
  onEdit: (category: Category) => void;
}

export function CategoryTable({ categories, onEdit }: CategoryTableProps) {
  const t = useTranslations('Inventory.Categories');
  const deleteCategory = useDeleteCategory();

  const handleDelete = (id: number) => {
    if (window.confirm(t('deleteConfirm.description'))) {
      deleteCategory.mutate(id);
    }
  };

  const getParentName = (parentId: number | null) => {
    if (!parentId) return '-';
    const parent = categories.find((c) => c.id === parentId);
    return parent ? parent.name : '-';
  };

  if (!categories.length) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border bg-muted/5">
        <p className="text-sm text-muted-foreground">{t('searchPlaceholder')}</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>{t('table.name')}</TableHead>
              <TableHead className="hidden sm:table-cell">{t('table.slug')}</TableHead>
              <TableHead className="hidden md:table-cell">{t('table.parent')}</TableHead>
              <TableHead>{t('table.status')}</TableHead>
              <TableHead className="w-[80px] text-right">{t('table.actions')}</TableHead>
            </TableRow>
          </TableHeader>
        <TableBody>
          {categories.map((category) => (
            <TableRow key={category.id} className="group hover:bg-muted/30">
              <TableCell className="font-medium whitespace-nowrap">
                {category.name}
                {/* On mobile, show the slug under the name */}
                <span className="block sm:hidden text-xs text-muted-foreground mt-1">{category.slug}</span>
              </TableCell>
              <TableCell className="hidden sm:table-cell text-muted-foreground whitespace-nowrap">{category.slug}</TableCell>
              <TableCell className="hidden md:table-cell text-muted-foreground whitespace-nowrap">{getParentName(category.parent)}</TableCell>
              <TableCell className="whitespace-nowrap">
                <StatusBadge 
                  status={category.is_active ? 'active' : 'suspended'} 
                  label={category.is_active ? t('status.active') : t('status.inactive')} 
                />
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(category)}>
                      <Edit className="mr-2 h-4 w-4" />
                      {t('actions.edit')}
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-red-600 focus:text-red-600" 
                      onClick={() => handleDelete(category.id)}
                      disabled={deleteCategory.isPending}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {t('actions.delete')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        </Table>
      </div>
    </div>
  );
}
