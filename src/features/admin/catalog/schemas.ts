import { z } from 'zod';

const imageUrlSchema = z
  .string()
  .trim()
  .default('')
  .refine(
    (value) => value === '' || value.startsWith('/') || /^https?:\/\//.test(value),
    'Ingresá una URL válida o una ruta local que empiece con /',
  );

export const productFormSchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().min(2, 'Ingresá un título'),
  slug: z.string().trim().optional().default(''),
  categoryId: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((value) => (value ? value : null)),
  description: z.string().trim().default(''),
  price: z.coerce.number().int('El precio debe ser un número entero').min(0, 'Precio inválido'),
  originalPrice: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .optional()
    .transform((value) => {
      if (value === null || value === undefined || value === '') return null;
      const parsed = Number(value);
      return Number.isFinite(parsed) ? Math.trunc(parsed) : Number.NaN;
    })
    .refine(
      (value) => value === null || (Number.isInteger(value) && value >= 0),
      'Precio original inválido',
    ),
  badge: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((value) => (value ? value : null)),
  isNew: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isActive: z.boolean().default(true),
  imageUrl: imageUrlSchema,
  imagePublicId: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((value) => (value ? value : null)),
  stock: z.coerce.number().int('El stock debe ser un número entero').min(0, 'Stock inválido'),
  sku: z.string().trim().optional().default(''),
});

export type ProductFormInput = z.input<typeof productFormSchema>;
export type ProductFormData = z.output<typeof productFormSchema>;

export const categoryFormSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, 'Ingresá un nombre'),
  slug: z.string().trim().optional().default(''),
  imageUrl: imageUrlSchema,
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export type CategoryFormInput = z.input<typeof categoryFormSchema>;
export type CategoryFormData = z.output<typeof categoryFormSchema>;

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
