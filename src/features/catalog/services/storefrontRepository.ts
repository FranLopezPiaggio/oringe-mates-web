import { and, asc, eq, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { categories, inventory, products } from '@/db/schema';
import { CATALOG_PRODUCTS } from '@/features/catalog/data/catalog';
import type { Product } from '@/features/catalog/components/ProductCard';
import type { Category as CategoryCard } from '@/features/home/components/CategoryGrid';
import { formatAR } from '@/features/checkout/domain/totals';

export interface StorefrontProduct extends Product {
  slug: string;
  numericPrice: number;
  stock: number;
  badge: string;
  description: string;
}

export interface StorefrontCategory extends CategoryCard {
  name: string;
}

const FALLBACK_CATEGORY_IMAGES: Record<string, string> = {
  mates: '/mate.jpg',
  bombillas: '/mate-campo.jpg',
  termos: '/mate-montana.jpg',
  accesorios: '/mate-termo.jpg',
  combos: '/mate.jpg',
  yerbas: '/mate-campo.jpg',
};

const DEFAULT_CATEGORIES: { slug: string; name: string }[] = [
  { slug: 'mates', name: 'Mates' },
  { slug: 'bombillas', name: 'Bombillas' },
  { slug: 'termos', name: 'Termos' },
  { slug: 'accesorios', name: 'Accesorios' },
  { slug: 'combos', name: 'Combos' },
];

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function fallbackProducts(): StorefrontProduct[] {
  return CATALOG_PRODUCTS.map((product) => ({
    id: product.id,
    slug: slugify(product.title),
    badge: product.badge ?? '',
    category: product.category,
    title: product.title,
    description: product.description,
    price: product.price,
    originalPrice: product.originalPrice,
    numericPrice: product.numericPrice,
    imageSrc: product.imageSrc,
    imageAlt: product.imageAlt,
    isNew: product.isNew,
    isTrending: product.isTrending,
    stock: 10,
  }));
}

function fallbackCategories(productsList: StorefrontProduct[]): StorefrontCategory[] {
  return DEFAULT_CATEGORIES.map((category) => {
    const productImage = productsList.find(
      (product) => slugify(product.category) === category.slug && product.imageSrc,
    )?.imageSrc;
    const imageSrc =
      productImage || FALLBACK_CATEGORY_IMAGES[category.slug] || FALLBACK_CATEGORY_IMAGES.mates;
    return {
      slug: category.slug,
      name: category.name,
      title: category.name,
      imageSrc,
      imageAlt: `${category.name} de Origen Mates`,
      href: `/catalogo?cat=${category.slug}`,
    };
  });
}

export async function getStorefrontProducts(): Promise<StorefrontProduct[]> {
  try {
    const db = getDb();
    const rows = await db
      .select({
        id: products.id,
        slug: products.slug,
        title: products.title,
        description: products.description,
        price: products.price,
        originalPrice: products.originalPrice,
        badge: products.badge,
        isNew: products.isNew,
        isTrending: products.isTrending,
        imageUrl: products.imageUrl,
        categoryName: categories.name,
        stock: sql<number>`coalesce(${inventory.stock}, 0)`,
        reservedStock: sql<number>`coalesce(${inventory.reservedStock}, 0)`,
      })
      .from(products)
      .leftJoin(categories, eq(categories.id, products.categoryId))
      .leftJoin(inventory, eq(inventory.productId, products.id))
      .where(eq(products.isActive, true))
      .orderBy(asc(products.createdAt), asc(products.title));

    if (rows.length === 0) return fallbackProducts();

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      badge: row.badge ?? '',
      category: row.categoryName ?? 'Mates',
      title: row.title,
      description: row.description ?? '',
      price: `$${formatAR(row.price)}`,
      originalPrice: row.originalPrice ? `$${formatAR(row.originalPrice)}` : undefined,
      numericPrice: row.price,
      imageSrc: row.imageUrl || '/mate.jpg',
      imageAlt: row.title,
      isNew: row.isNew,
      isTrending: row.isTrending,
      stock: Math.max(0, Number(row.stock) - Number(row.reservedStock)),
    }));
  } catch {
    return fallbackProducts();
  }
}

export async function getStorefrontCategories(): Promise<StorefrontCategory[]> {
  try {
    const db = getDb();
    const categoryRows = await db
      .select({ id: categories.id, name: categories.name, slug: categories.slug, imageUrl: categories.imageUrl })
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.name));

    if (categoryRows.length === 0) return fallbackCategories(await getStorefrontProducts());

    const imageRows = await db
      .select({ categoryId: products.categoryId, imageUrl: products.imageUrl })
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(asc(products.createdAt));

    const firstImageByCategory = new Map<string, string>();
    for (const row of imageRows) {
      if (row.categoryId && row.imageUrl && !firstImageByCategory.has(row.categoryId)) {
        firstImageByCategory.set(row.categoryId, row.imageUrl);
      }
    }

    return categoryRows.map((category) => ({
      slug: category.slug,
      name: category.name,
      title: category.name,
      imageSrc:
        category.imageUrl ||
        firstImageByCategory.get(category.id) ||
        FALLBACK_CATEGORY_IMAGES[category.slug] ||
        '/mate.jpg',
      imageAlt: `${category.name} de Origen Mates`,
      href: `/catalogo?cat=${category.slug}`,
    }));
  } catch {
    return fallbackCategories(await getStorefrontProducts());
  }
}

export async function getStorefrontProductBySlug(slug: string): Promise<StorefrontProduct | null> {
  try {
    const db = getDb();
    const [row] = await db
      .select({
        id: products.id,
        slug: products.slug,
        title: products.title,
        description: products.description,
        price: products.price,
        originalPrice: products.originalPrice,
        badge: products.badge,
        isNew: products.isNew,
        isTrending: products.isTrending,
        imageUrl: products.imageUrl,
        categoryName: categories.name,
        stock: sql<number>`coalesce(${inventory.stock}, 0)`,
        reservedStock: sql<number>`coalesce(${inventory.reservedStock}, 0)`,
      })
      .from(products)
      .leftJoin(categories, eq(categories.id, products.categoryId))
      .leftJoin(inventory, eq(inventory.productId, products.id))
      .where(and(eq(products.slug, slug), eq(products.isActive, true)))
      .limit(1);

    if (!row) return null;

    return {
      id: row.id,
      slug: row.slug,
      badge: row.badge ?? '',
      category: row.categoryName ?? 'Mates',
      title: row.title,
      description: row.description ?? '',
      price: `$${formatAR(row.price)}`,
      originalPrice: row.originalPrice ? `$${formatAR(row.originalPrice)}` : undefined,
      numericPrice: row.price,
      imageSrc: row.imageUrl || '/mate.jpg',
      imageAlt: row.title,
      isNew: row.isNew,
      isTrending: row.isTrending,
      stock: Math.max(0, Number(row.stock) - Number(row.reservedStock)),
    };
  } catch {
    return fallbackProducts().find((product) => product.slug === slug) ?? null;
  }
}
