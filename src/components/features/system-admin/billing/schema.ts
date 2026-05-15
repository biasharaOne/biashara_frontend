import * as z from 'zod';

export const planSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  slug: z.string().min(2, 'Slug must be at least 2 characters').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase and contain only letters, numbers, and hyphens'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price_monthly: z.coerce.number().min(0),
  price_yearly: z.coerce.number().min(0),
  currency: z.string().min(1, 'Currency is required').max(3),
  trial_days: z.coerce.number().min(0),
  is_active: z.boolean(),
  is_public: z.boolean(),
  quotas: z.record(z.string(), z.coerce.number().min(0)),
  features: z.record(z.string(), z.boolean()),
});

export type PlanFormValues = z.infer<typeof planSchema>;
