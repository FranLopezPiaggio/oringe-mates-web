import Link from 'next/link';
import { createDrizzleOrderAdminRepository } from '@/features/admin/orders/services/drizzleOrderAdminRepository';
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from '@/features/admin/orders/domain/orderStatus';
import type { AdminOrderSummary } from '@/features/admin/orders/services/orderAdminRepository';
import { formatAR } from '@/features/checkout/domain/totals';
import { formatOrderNumberDisplay } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

function isOrderStatus(value: string | undefined): value is OrderStatus {
  return Boolean(value && (ORDER_STATUSES as string[]).includes(value));
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING_CONFIRMATION: 'bg-tertiary-fixed text-tertiary-container',
  CONFIRMED: 'bg-secondary-container text-on-secondary-container',
  SHIPPED: 'bg-primary-fixed text-on-primary-fixed-variant',
  CANCELLED: 'bg-error-container text-on-error-container',
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = isOrderStatus(params.status) ? params.status : undefined;

  let orders: AdminOrderSummary[] = [];
  let loadError = false;
  try {
    orders = await createDrizzleOrderAdminRepository().listOrders(status);
  } catch {
    loadError = true;
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-1">Operación</p>
        <h1 className="font-serif text-3xl md:text-4xl text-brand-brown">Pedidos</h1>
      </header>

      <nav className="flex flex-wrap gap-2">
        <Link
          href="/admin/pedidos"
          className={`px-3 py-2 border font-sans text-xs uppercase tracking-wider transition-colors ${
            !status ? 'border-brand-brown bg-brand-brown text-cream' : 'border-border-warm text-brand-brown/70 hover:border-brand-brown'
          }`}
        >
          Todos
        </Link>
        {ORDER_STATUSES.map((item) => (
          <Link
            key={item}
            href={`/admin/pedidos?status=${item}`}
            className={`px-3 py-2 border font-sans text-xs uppercase tracking-wider transition-colors ${
              status === item ? 'border-brand-brown bg-brand-brown text-cream' : 'border-border-warm text-brand-brown/70 hover:border-brand-brown'
            }`}
          >
            {ORDER_STATUS_LABELS[item]}
          </Link>
        ))}
      </nav>

      {loadError ? (
        <p className="bg-surface-card border border-border-warm p-6 font-sans text-sm text-brand-brown/80">
          No pudimos cargar los pedidos. Revisá la conexión a la base de datos.
        </p>
      ) : orders.length === 0 ? (
        <p className="bg-surface-card border border-border-warm p-6 font-sans text-sm text-brand-brown/60">
          No hay pedidos para mostrar.
        </p>
      ) : (
        <div className="bg-surface-card border border-border-warm overflow-x-auto">
          <table className="w-full text-left font-sans text-sm">
            <thead className="text-[11px] uppercase tracking-wider text-brand-brown/60 border-b border-border-warm">
              <tr>
                <th className="px-4 py-3">Pedido</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 font-semibold">#{formatOrderNumberDisplay(order.orderNumber)}</td>
                  <td className="px-4 py-3">{order.customerName}</td>
                  <td className="px-4 py-3 text-brand-brown/70 whitespace-nowrap">
                    {new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' }).format(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">${formatAR(order.total)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`inline-block px-2 py-0.5 text-[11px] uppercase tracking-wider ${STATUS_STYLES[order.status]}`}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      {order.isUnderReview && (
                        <span className="inline-block px-2 py-0.5 text-[11px] uppercase tracking-wider bg-tertiary-fixed text-tertiary-container">
                          Revisión de stock
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/pedidos/${order.id}`} className="text-brand-olive hover:text-brand-brown underline underline-offset-4">
                      Ver detalle
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
