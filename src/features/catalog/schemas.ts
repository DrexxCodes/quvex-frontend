import { z } from 'zod';
import { slugify } from '@/lib/format';
import { CATEGORY_ICONS } from './constants';

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Enter a slug')
  .max(60)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single dashes');

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, 'Name needs at least 2 characters').max(60, 'Keep the name under 60 characters'),
  slug,
  description: z.string().trim().max(300, 'Keep the description under 300 characters'),
  icon: z.string().refine((v) => v === '' || v in CATEGORY_ICONS, 'Pick an icon from the list'),
  imageUrl: z.string(),
  isActive: z.boolean(),
});
export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export const subCategoryFormSchema = z.object({
  name: z.string().trim().min(2, 'Name needs at least 2 characters').max(60, 'Keep the name under 60 characters'),
});

/** The slug an admin sees suggested while typing a name. Mirrors the server's slugify ("&" becomes "and"), so both agree. */
export const suggestSlug = (name: string) => slugify(name.replace(/&/g, ' and ')).slice(0, 60).replace(/-+$/, '');
