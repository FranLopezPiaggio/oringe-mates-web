import 'dotenv/config';
import { getDb } from './index';
import { categories, inventory, products } from './schema';
import { CATALOG_PRODUCTS } from '@/features/catalog/data/catalog';

const CATEGORY_NAMES = ['Mates', 'Bombillas', 'Termos', 'Accesorios', 'Combos'];

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function seed() {
  const db = getDb();

  const categoryNames = [...new Set([...CATEGORY_NAMES, ...CATALOG_PRODUCTS.map((p) => p.category)])];
  await db
    .insert(categories)
    .values(categoryNames.map((name, index) => ({ name, slug: slugify(name), sortOrder: index })))
    .onConflictDoNothing({ target: categories.slug });

  const savedCategories = await db.select().from(categories);
  const categoryBySlug = new Map(savedCategories.map((c) => [c.slug, c.id]));

  for (const [index, product] of CATALOG_PRODUCTS.entries()) {
    const slug = slugify(product.title);
    await db
      .insert(products)
      .values({
        id: product.id,
        categoryId: categoryBySlug.get(slugify(product.category)) ?? null,
        title: product.title,
        slug,
        description: product.description,
        price: product.numericPrice,
        badge: product.badge ?? null,
        isNew: product.isNew ?? false,
        isTrending: product.isTrending ?? false,
        isActive: true,
        imageUrl: product.imageSrc,
      })
      .onConflictDoNothing({ target: products.id });

    await db
      .insert(inventory)
      .values({
        productId: product.id,
        sku: `OM-${String(index + 1).padStart(4, '0')}`,
        stock: 10,
        reservedStock: 0,
      })
      .onConflictDoNothing();
  }

  console.log(`Seed listo: ${categoryNames.length} categorías, ${CATALOG_PRODUCTS.length} productos.`);
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
