import { notFound } from 'next/navigation';
import ProductForm from '@/features/admin/components/ProductForm';
import { getAdminProduct, listAdminCategories } from '@/features/admin/catalog/repository';

export const dynamic = 'force-dynamic';

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getAdminProduct(id);
  if (!product) notFound();

  let categories: { id: string; name: string }[] = [];
  try {
    categories = (await listAdminCategories()).map(({ id: categoryId, name }) => ({ id: categoryId, name }));
  } catch {
    categories = [];
  }

  return <ProductForm categories={categories} product={product} />;
}
