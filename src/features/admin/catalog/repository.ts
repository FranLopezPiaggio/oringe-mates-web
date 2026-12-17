import { asc, eq, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { categories, inventory, products } from '@/db/schema';
import { AdminError } from '@/features/admin/domain/errors';
import {
  categoryFormSchema,
  productFormSchema,
  slugify,
  type CategoryFormInput,
  type ProductFormInput,
} from './schemas';

export interface AdminProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  originalPrice: number | null;
  badge: string | null;
  isNew: boolean;
  isTrending: boolean;
  isActive: boolean;
  imageUrl: string | null;
  imagePublicId: string | null;
  categoryId: string | null;
  categoryName: string | null;
  stock: number;
  reservedStock: number;
  sku: string | null;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  sortOrder: number;
  productCount: number;
}

function pgErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const direct = (error as { code?: string }).code;
  if (direct) return direct;
  return (error as { cause?: { code?: string } }).cause?.code;
}

function zodFieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join('.') || 'form';
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

function parseProductInput(input: ProductFormInput) {
  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new AdminError('VALIDATION_ERROR', 'Revisá los datos del producto.', zodFieldErrors(parsed.error));
  }
  return parsed.data;
}

function parseCategoryInput(input: CategoryFormInput) {
  const parsed = categoryFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new AdminError('VALIDATION_ERROR', 'Revisá los datos de la categoría.', zodFieldErrors(parsed.error));
  }
  return parsed.data;
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  const db = getDb();
  const rows = await db
    .select({
      id: products.id,
      title: products.title,
      slug: products.slug,
      description: products.description,
      price: products.price,
      originalPrice: products.originalPrice,
      badge: products.badge,
      isNew: products.isNew,
      isTrending: products.isTrending,
      isActive: products.isActive,
      imageUrl: products.imageUrl,
      imagePublicId: products.imagePublicId,
      categoryId: products.categoryId,
      categoryName: categories.name,
      stock: sql<number>`coalesce(${inventory.stock}, 0)`,
      reservedStock: sql<number>`coalesce(${inventory.reservedStock}, 0)`,
      sku: inventory.sku,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .leftJoin(inventory, eq(inventory.productId, products.id))
    .orderBy(asc(products.title));

  return rows.map((row) => ({
    ...row,
    description: row.description ?? '',
    stock: Number(row.stock),
    reservedStock: Number(row.reservedStock),
  }));
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  const all = await listAdminProducts();
  return all.find((product) => product.id === id) ?? null;
}

export async function createAdminProduct(input: ProductFormInput): Promise<string> {
  const data = parseProductInput(input);
  const db = getDb();
  const slug = slugify(data.slug || data.title) || `producto-${Date.now()}`;
  const sku = data.sku || `OM-${Date.now().toString(36).toUpperCase()}`;

  try {
    return await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(products)
        .values({
          id: crypto.randomUUID(),
          categoryId: data.categoryId,
          title: data.title,
          slug,
          description: data.description,
          price: data.price,
          originalPrice: data.originalPrice,
          badge: data.badge,
          isNew: data.isNew,
          isTrending: data.isTrending,
          isActive: data.isActive,
          imageUrl: data.imageUrl || null,
          imagePublicId: data.imagePublicId,
        })
        .returning({ id: products.id });

      await tx.insert(inventory).values({
        productId: created.id,
        sku,
        stock: data.stock,
        reservedStock: 0,
      });

      return created.id;
    });
  } catch (error) {
    if (pgErrorCode(error) === '23505') {
      throw new AdminError('CONFLICT', 'Ya existe un producto con ese slug o SKU.');
    }
    throw error;
  }
}

export async function updateAdminProduct(id: string, input: ProductFormInput): Promise<void> {
  const data = parseProductInput({ ...input, id });
  const db = getDb();
  const existing = await getAdminProduct(id);
  if (!existing) throw new AdminError('NOT_FOUND', 'Producto no encontrado.');
  const slug = slugify(data.slug || data.title) || existing.slug;

  try {
    await db.transaction(async (tx) => {
      await tx
        .update(products)
        .set({
          categoryId: data.categoryId,
          title: data.title,
          slug,
          description: data.description,
          price: data.price,
          originalPrice: data.originalPrice,
          badge: data.badge,
          isNew: data.isNew,
          isTrending: data.isTrending,
          isActive: data.isActive,
          imageUrl: data.imageUrl || null,
          imagePublicId: data.imagePublicId,
          updatedAt: new Date(),
        })
        .where(eq(products.id, id));

      if (existing.sku) {
        await tx
          .update(inventory)
          .set({
            stock: data.stock,
            ...(data.sku ? { sku: data.sku } : {}),
          })
          .where(eq(inventory.productId, id));
      } else {
        await tx.insert(inventory).values({
          productId: id,
          sku: data.sku || `OM-${Date.now().toString(36).toUpperCase()}`,
          stock: data.stock,
          reservedStock: 0,
        });
      }
    });
  } catch (error) {
    if (pgErrorCode(error) === '23505') {
      throw new AdminError('CONFLICT', 'Ya existe un producto con ese slug o SKU.');
    }
    throw error;
  }
}

export async function listAdminCategories(): Promise<AdminCategory[]> {
  const db = getDb();
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      imageUrl: categories.imageUrl,
      sortOrder: categories.sortOrder,
      productCount: sql<number>`count(${products.id})`,
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  return rows.map((row) => ({ ...row, productCount: Number(row.productCount) }));
}

export async function saveAdminCategory(input: CategoryFormInput): Promise<string> {
  const data = parseCategoryInput(input);
  const db = getDb();
  const slug = slugify(data.slug || data.name) || `categoria-${Date.now()}`;

  try {
    if (data.id) {
      const existing = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, data.id)).limit(1);
      if (existing.length === 0) throw new AdminError('NOT_FOUND', 'Categoría no encontrada.');
      await db
        .update(categories)
        .set({ name: data.name, slug, imageUrl: data.imageUrl || null, sortOrder: data.sortOrder })
        .where(eq(categories.id, data.id));
      return data.id;
    }

    const [created] = await db
      .insert(categories)
      .values({
        name: data.name,
        slug,
        imageUrl: data.imageUrl || null,
        sortOrder: data.sortOrder,
      })
      .returning({ id: categories.id });
    return created.id;
  } catch (error) {
    if (pgErrorCode(error) === '23505') {
      throw new AdminError('CONFLICT', 'Ya existe una categoría con ese slug.');
    }
    throw error;
  }
}

export async function deleteAdminCategory(id: string): Promise<void> {
  const db = getDb();
  try {
    await db.delete(categories).where(eq(categories.id, id));
  } catch (error) {
    if (pgErrorCode(error) === '23503') {
      throw new AdminError('CONFLICT', 'La categoría tiene productos asociados. Reasignalos antes de eliminarla.');
    }
    throw error;
  }
}
