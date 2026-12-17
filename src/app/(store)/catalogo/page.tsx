import type { Metadata } from 'next';
import CatalogView from '@/features/catalog/components/CatalogView';
import {
  getStorefrontCategories,
  getStorefrontProducts,
} from '@/features/catalog/services/storefrontRepository';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Catálogo de Piezas • Origen Mates',
  description: 'Explora nuestra colección de mates de calabaza, alpaca y accesorios artesanales.',
};

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCategories(),
  ]);

  return (
    <CatalogView
      products={products}
      categories={categories.map((category) => ({
        slug: category.slug,
        name: category.name,
      }))}
      initialQuery={params.q ?? ''}
      initialCategory={params.cat ?? 'todas'}
    />
  );
}
