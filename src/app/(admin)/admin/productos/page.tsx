import Image from 'next/image';
import Link from 'next/link';
import { listAdminProducts, type AdminProduct } from '@/features/admin/catalog/repository';
import { formatAR } from '@/features/checkout/domain/totals';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  let products: AdminProduct[] = [];
  let loadError = false;
  try {
    products = await listAdminProducts();
  } catch {
    loadError = true;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-1">Catálogo</p>
          <h1 className="font-serif text-3xl md:text-4xl text-brand-brown">Productos</h1>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="inline-flex items-center justify-center px-6 py-3 bg-brand-brown text-cream font-sans text-xs font-semibold uppercase tracking-widest hover:bg-brand-olive transition-colors"
        >
          Nuevo producto
        </Link>
      </header>

      {loadError ? (
        <p className="bg-surface-card border border-border-warm p-6 font-sans text-sm text-brand-brown/80">
          No pudimos cargar los productos. Revisá la conexión a la base de datos.
        </p>
      ) : products.length === 0 ? (
        <p className="bg-surface-card border border-border-warm p-6 font-sans text-sm text-brand-brown/60">
          Todavía no hay productos. Creá el primero o corré <code>npm run db:seed</code>.
        </p>
      ) : (
        <div className="bg-surface-card border border-border-warm overflow-x-auto">
          <table className="w-full text-left font-sans text-sm">
            <thead className="text-[11px] uppercase tracking-wider text-brand-brown/60 border-b border-border-warm">
              <tr>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3 text-right">Precio</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {products.map((product) => {
                const available = product.stock - product.reservedStock;
                return (
                  <tr key={product.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {product.imageUrl ? (
                          <div className="relative w-10 h-12 bg-bg-warm border border-border-warm overflow-hidden shrink-0">
                            <Image src={product.imageUrl} alt={product.title} fill unoptimized sizes="40px" className="object-cover" />
                          </div>
                        ) : (
                          <div className="w-10 h-12 bg-bg-warm border border-border-warm shrink-0" />
                        )}
                        <div>
                          <p className="font-semibold text-brand-brown">{product.title}</p>
                          <p className="text-xs text-brand-brown/60">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-brand-brown/80">{product.categoryName ?? '—'}</td>
                    <td className="px-4 py-3 text-right">${formatAR(product.price)}</td>
                    <td className="px-4 py-3 text-right">
                      {available} disp.
                      <span className="block text-xs text-brand-brown/60">
                        {product.stock} fís. / {product.reservedStock} res.
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 text-[11px] uppercase tracking-wider ${product.isActive ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-on-error-container'}`}>
                        {product.isActive ? 'Activo' : 'Archivado'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/productos/${product.id}`} className="text-brand-olive hover:text-brand-brown underline underline-offset-4">
                        Editar
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
