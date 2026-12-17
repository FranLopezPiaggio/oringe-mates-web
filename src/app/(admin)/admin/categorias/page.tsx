import CategoriesManager from '@/features/admin/components/CategoriesManager';
import { listAdminCategories, type AdminCategory } from '@/features/admin/catalog/repository';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  let categories: AdminCategory[] = [];
  let loadError = false;
  try {
    categories = await listAdminCategories();
  } catch {
    loadError = true;
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-1">Catálogo</p>
        <h1 className="font-serif text-3xl md:text-4xl text-brand-brown">Categorías</h1>
      </header>

      {loadError ? (
        <p className="bg-surface-card border border-border-warm p-6 font-sans text-sm text-brand-brown/80">
          No pudimos cargar las categorías. Revisá la conexión a la base de datos.
        </p>
      ) : (
        <CategoriesManager categories={categories} />
      )}
    </div>
  );
}
