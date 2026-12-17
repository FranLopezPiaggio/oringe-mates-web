import { describe, it, expect } from 'vitest';
import { categoryFormSchema, productFormSchema, slugify } from '../schemas';

describe('admin catalog schemas', () => {
  it('normaliza un producto válido con defaults', () => {
    const parsed = productFormSchema.parse({
      title: 'Mate Imperial',
      price: '35000',
      stock: '5',
    });
    expect(parsed.price).toBe(35000);
    expect(parsed.stock).toBe(5);
    expect(parsed.isActive).toBe(true);
    expect(parsed.badge).toBeNull();
    expect(parsed.originalPrice).toBeNull();
    expect(parsed.categoryId).toBeNull();
  });

  it('rechaza precio y stock inválidos y URLs de imagen no permitidas', () => {
    const result = productFormSchema.safeParse({
      title: 'X',
      price: -10,
      stock: 1.5,
      imageUrl: 'javascript:alert(1)',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const keys = result.error.issues.map((issue) => issue.path.join('.'));
      expect(keys).toContain('price');
      expect(keys).toContain('stock');
      expect(keys).toContain('imageUrl');
    }
  });

  it('normaliza precio original opcional y rechaza negativos', () => {
    expect(productFormSchema.parse({ title: 'Combo', price: 100, stock: 1, originalPrice: '120000' }).originalPrice).toBe(120000);
    expect(productFormSchema.parse({ title: 'Mate', price: 100, stock: 1, originalPrice: '' }).originalPrice).toBeNull();
    expect(productFormSchema.safeParse({ title: 'Mate', price: 100, stock: 1, originalPrice: -1 }).success).toBe(false);
  });

  it('slugify quita acentos y espacios', () => {
    expect(slugify('Mate Imperial Ñandú 1L')).toBe('mate-imperial-nandu-1l');
  });

  it('valida categorías', () => {
    const parsed = categoryFormSchema.parse({ name: 'Mates', imageUrl: '/mate.jpg' });
    expect(parsed.slug).toBe('');
    expect(parsed.sortOrder).toBe(0);
    expect(categoryFormSchema.safeParse({ name: 'A' }).success).toBe(false);
  });
});
