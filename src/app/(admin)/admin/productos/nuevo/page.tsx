import ProductForm from '@/features/admin/components/ProductForm';
import { listAdminCategories } from '@/features/admin/catalog/repository';

export const dynamic = 'force-dynamic';

export default async function AdminNewProductPage() {
  let categories: { id: string; name: string }[] = [];
  try {
    categories = (await listAdminCategories()).map(({ id, name }) => ({ id, name }));
  } catch {
    categories = [];
  }

  return <ProductForm categories={categories} />;
}
