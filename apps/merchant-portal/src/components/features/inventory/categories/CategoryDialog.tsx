'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslations } from 'next-intl';
import { FolderTree, ChevronDown, ChevronUp, Plus } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Category, CategoryFormData, CategoryId } from '@/api/inventory/categories';
import { useCreateCategory, useUpdateCategory, useCategories } from '@/hooks/useCategories';

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category | null;
}

const PRESET_KEYS = [
  'beverages',
  'groceries',
  'cosmetics',
  'electronics',
  'household',
  'clothing',
] as const;

const categoryFormSchema = z.object({
  name: z.string().trim().min(2, 'Category Name must be at least 2 characters'),
  parent: z.union([z.string(), z.number()]).nullable().optional(),
  description: z.string().optional(),
  is_active: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

/**
 * Recursively collects the category ID and all descendant IDs to prevent cyclical parent selection.
 */
function collectCategoryAndDescendantIds(category: Category): Set<CategoryId> {
  const excluded = new Set<CategoryId>([category.id]);
  const walk = (nodes?: Category[]) => {
    if (!nodes) return;
    for (const node of nodes) {
      excluded.add(node.id);
      walk(node.children);
    }
  };
  walk(category.children);
  return excluded;
}

export function CategoryDialog({ open, onOpenChange, category }: CategoryDialogProps) {
  const t = useTranslations('Inventory.Categories');
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const { data: categories = [] } = useCategories();

  const isEditing = !!category;
  const [showMoreOptions, setShowMoreOptions] = React.useState(false);
  const nameInputRef = React.useRef<HTMLInputElement | null>(null);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: '',
      parent: null,
      description: '',
      is_active: true,
    },
  });

  // Synchronize form values and focus on modal open
  React.useEffect(() => {
    if (!open) {
      setShowMoreOptions(false);
      return;
    }

    if (category) {
      form.reset({
        name: category.name,
        parent: category.parent ?? null,
        description: category.description || '',
        is_active: category.is_active ?? true,
      });
      setShowMoreOptions(Boolean(category.parent || category.description));
    } else {
      form.reset({
        name: '',
        parent: null,
        description: '',
        is_active: true,
      });
      setShowMoreOptions(false);
    }

    const timer = setTimeout(() => {
      nameInputRef.current?.focus();
    }, 50);
    return () => clearTimeout(timer);
  }, [category, open, form]);

  const existingNamesSet = React.useMemo(
    () =>
      new Set(
        categories
          .filter((c) => c.id !== category?.id)
          .map((c) => c.name.trim().toLowerCase())
      ),
    [categories, category?.id]
  );

  // Exclude self and descendants when selecting an optional parent category
  const parentOptions = React.useMemo(() => {
    if (!category) return categories;
    const excludedIds = collectCategoryAndDescendantIds(category);
    return categories.filter((c) => !excludedIds.has(c.id));
  }, [categories, category]);

  // Quick retail presets excluding categories the merchant has already created
  const availablePresets = React.useMemo(() => {
    if (isEditing) return [];
    return PRESET_KEYS.map((key) => ({
      key,
      label: t(`form.presets.${key}`),
    })).filter((preset) => !existingNamesSet.has(preset.label.trim().toLowerCase()));
  }, [isEditing, existingNamesSet, t]);

  const submitCategory = async (values: CategoryFormValues, keepOpen: boolean) => {
    const cleanName = values.name.trim();

    if (existingNamesSet.has(cleanName.toLowerCase())) {
      form.setError('name', {
        type: 'manual',
        message: t('form.duplicateError'),
      });
      nameInputRef.current?.focus();
      return;
    }

    const payload: CategoryFormData = {
      name: cleanName,
      parent: values.parent ?? null,
      description: values.description?.trim() || '',
      ordering: category?.ordering ?? 0,
      is_active: values.is_active,
    };

    try {
      if (isEditing && category) {
        await updateCategory.mutateAsync({ id: category.id, data: payload });
        onOpenChange(false);
      } else {
        await createCategory.mutateAsync(payload);
        if (keepOpen) {
          form.reset({
            name: '',
            parent: values.parent ?? null,
            description: '',
            is_active: true,
          });
          setTimeout(() => {
            nameInputRef.current?.focus();
          }, 30);
        } else {
          onOpenChange(false);
        }
      }
    } catch (error) {
      console.error('Failed to save category:', error);
    }
  };

  const isSaving = createCategory.isPending || updateCategory.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[88vh] flex flex-col p-0 overflow-hidden rounded-lg border border-border/60">
        <DialogHeader className="p-5 border-b border-border/40 shrink-0">
          <DialogTitle className="text-base font-semibold tracking-tight text-foreground flex items-center gap-2">
            <FolderTree className="size-4 text-primary" />
            <span>{isEditing ? t('editCategory') : t('addCategory')}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-0.5">
            {t('description')}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => submitCategory(values, false))}
            className="flex flex-col flex-1 min-h-0"
          >
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              {/* 1. Primary Category Name Field */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('form.name')} *
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t('form.namePlaceholder')}
                        className="h-9 text-sm rounded-md"
                        {...field}
                        ref={(el) => {
                          field.ref(el);
                          nameInputRef.current = el;
                        }}
                      />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              {/* 2. One-Tap Retail Suggestions (Create Mode Only) */}
              {!isEditing && availablePresets.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] text-muted-foreground font-medium">
                    {t('form.quickPickLabel')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {availablePresets.map((preset) => (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => {
                          form.setValue('name', preset.label, {
                            shouldValidate: true,
                            shouldDirty: true,
                          });
                          nameInputRef.current?.focus();
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-muted/30 px-2 py-1 text-[11px] font-medium text-foreground hover:bg-muted transition-colors"
                      >
                        <Plus className="size-2.5 text-muted-foreground" />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Compact Visibility Toggle */}
              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                    <div className="space-y-0.5 pr-3">
                      <FormLabel className="text-xs font-medium cursor-pointer">
                        {t('form.isActive')}
                      </FormLabel>
                      <FormDescription className="text-[11px] text-muted-foreground">
                        {t('form.isActiveDesc')}
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              {/* 4. Optional Parent & Description Accordion */}
              <div className="pt-1 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setShowMoreOptions(!showMoreOptions)}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors py-1"
                >
                  {showMoreOptions ? (
                    <ChevronUp className="size-3.5" />
                  ) : (
                    <ChevronDown className="size-3.5" />
                  )}
                  <span>
                    {showMoreOptions ? t('form.hideMoreOptions') : `+ ${t('form.moreOptions')}`}
                  </span>
                </button>

                {showMoreOptions && (
                  <div className="space-y-3 pt-2 bg-muted/20 p-3 rounded-lg border border-border/40 mt-1">
                    <FormField
                      control={form.control}
                      name="parent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-medium">
                            {t('form.parent')}
                          </FormLabel>
                          <Select
                            onValueChange={(val) => {
                              if (val === 'none') {
                                field.onChange(null);
                              } else if (val) {
                                field.onChange(val);
                              }
                            }}
                            value={field.value ? String(field.value) : 'none'}
                          >
                            <FormControl>
                              <SelectTrigger className="h-8 text-xs rounded-md bg-background">
                                <SelectValue placeholder={t('form.parentPlaceholder')} />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-md">
                              <SelectItem value="none" className="text-xs">
                                {t('form.parentPlaceholder')}
                              </SelectItem>
                              {parentOptions.map((opt) => (
                                <SelectItem
                                  key={String(opt.id)}
                                  value={String(opt.id)}
                                  className="text-xs"
                                >
                                  {opt.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-[11px]" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-medium">
                            {t('form.description')}
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder={t('form.descriptionPlaceholder')}
                              className="min-h-[64px] text-xs resize-none rounded-md bg-background"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-[11px]" />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div className="p-4 border-t border-border/40 bg-muted/20 shrink-0 flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs rounded-md"
                onClick={() => onOpenChange(false)}
                disabled={isSaving}
              >
                {t('deleteConfirm.cancel')}
              </Button>

              {!isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs rounded-md font-medium"
                  disabled={isSaving}
                  onClick={form.handleSubmit((values) => submitCategory(values, true))}
                >
                  {t('form.saveAndAddAnother')}
                </Button>
              )}

              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-md font-medium"
                disabled={isSaving}
              >
                {isSaving ? t('form.saving') : isEditing ? t('form.save') : t('form.create')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
