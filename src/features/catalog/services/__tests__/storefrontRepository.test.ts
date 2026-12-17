import { describe, it, expect } from 'vitest';
import {
  getStorefrontCategories,
  getStorefrontProductBySlug,
  getStorefrontProducts,
} from '../storefrontRepository';

const hasDatabase = Boolean(process.env.DATABASE_URL);

describe.skipIf(hasDatabase)('storefrontRepository (fallback sin DB)', () => {
  it('devuelve productos mock con slug y stock', async () => {
    const products = await getStorefrontProducts();
    expect(products.length).toBeGreaterThan(0);
    expect(products[0].slug).toBeTruthy();
    expect(products[0].stock).toBeGreaterThan(0);
  });

  it('devuelve categorías con imagen y href al catálogo filtrado', async () => {
    const categories = await getStorefrontCategories();
    expect(categories.length).toBeGreaterThan(0);
    expect(categories[0].imageSrc).toBeTruthy();
    expect(categories[0].href).toMatch(/^\/catalogo\?cat=/);
  });

  it('busca un producto por slug y devuelve null si no existe', async () => {
    const products = await getStorefrontProducts();
    const found = await getStorefrontProductBySlug(products[0].slug);
    expect(found?.id).toBe(products[0].id);
    expect(await getStorefrontProductBySlug('producto-inexistente')).toBeNull();
  });
});
