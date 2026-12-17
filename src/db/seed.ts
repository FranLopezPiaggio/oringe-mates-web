import 'dotenv/config';
import { getDb } from './index';
import { appSettings, categories, inventory, products } from './schema';
import { CATALOG_PRODUCTS } from '@/features/catalog/data/catalog';

const CATEGORY_NAMES = ['Mates', 'Bombillas', 'Termos', 'Accesorios', 'Combos'];

const CATEGORY_IMAGES: Record<string, string> = {
  mates: '/mate.jpg',
  bombillas: '/mate-campo.jpg',
  termos: '/mate-montana.jpg',
  accesorios: '/mate-termo.jpg',
  combos: '/mate.jpg',
  yerbas: '/mate-campo.jpg',
};

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function parsePrice(value?: string): number | null {
  if (!value) return null;
  const digits = value.replace(/\D/g, '');
  return digits ? Number(digits) : null;
}

async function seed() {
  const db = getDb();

  const envThreshold = process.env.LOW_STOCK_THRESHOLD;
  const defaultThreshold = envThreshold && /^\d+$/.test(envThreshold) ? envThreshold : '3';
  await db
    .insert(appSettings)
    .values({ key: 'low_stock_threshold', value: defaultThreshold })
    .onConflictDoNothing({ target: appSettings.key });

  const categoryNames = [...new Set([...CATEGORY_NAMES, ...CATALOG_PRODUCTS.map((p) => p.category)])];
  for (const [index, name] of categoryNames.entries()) {
    const slug = slugify(name);
    await db
      .insert(categories)
      .values({
        name,
        slug,
        imageUrl: CATEGORY_IMAGES[slug] ?? null,
        sortOrder: index,
      })
      .onConflictDoUpdate({
        target: categories.slug,
        set: {
          name,
          imageUrl: CATEGORY_IMAGES[slug] ?? null,
          sortOrder: index,
        },
      });
  }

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
        originalPrice: parsePrice(product.originalPrice),
        badge: product.badge || null,
        isNew: product.isNew ?? false,
        isTrending: product.isTrending ?? false,
        isActive: true,
        imageUrl: product.imageSrc,
      })
      .onConflictDoUpdate({
        target: products.id,
        set: {
          categoryId: categoryBySlug.get(slugify(product.category)) ?? null,
          title: product.title,
          slug,
          description: product.description,
          price: product.numericPrice,
          originalPrice: parsePrice(product.originalPrice),
          badge: product.badge || null,
          isNew: product.isNew ?? false,
          isTrending: product.isTrending ?? false,
          isActive: true,
          imageUrl: product.imageSrc,
          updatedAt: new Date(),
        },
      });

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
