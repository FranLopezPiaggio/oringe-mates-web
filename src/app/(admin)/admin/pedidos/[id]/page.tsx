import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { createDrizzleOrderAdminRepository } from '@/features/admin/orders/services/drizzleOrderAdminRepository';
import {
  ALLOWED_TRANSITIONS,
  ORDER_STATUS_LABELS,
  isBilledStatus,
} from '@/features/admin/orders/domain/orderStatus';
import OrderStatusActions from '@/features/admin/components/OrderStatusActions';
import { DELIVERY_LABELS, PAYMENT_LABELS } from '@/lib/whatsapp';
import { formatAR } from '@/features/checkout/domain/totals';
import { formatOrderNumberDisplay } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await createDrizzleOrderAdminRepository().getOrderById(id);
  if (!order) notFound();

  const transitions = ALLOWED_TRANSITIONS[order.status];

  return (
    <div className="space-y-6">
      <Link
        href="/admin/pedidos"
        className="inline-flex items-center gap-2 font-sans text-xs uppercase tracking-wider text-brand-brown/70 hover:text-brand-brown"
      >
        <ArrowLeft className="w-4 h-4" /> Volver a pedidos
      </Link>

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-1">
            Pedido #{formatOrderNumberDisplay(order.orderNumber)} · {order.orderHash}
          </p>
          <h1 className="font-serif text-3xl md:text-4xl text-brand-brown">
            {ORDER_STATUS_LABELS[order.status]}
          </h1>
          <p className="font-sans text-sm text-brand-brown/70 mt-1">
            Creado el {new Intl.DateTimeFormat('es-AR', { dateStyle: 'long', timeStyle: 'short' }).format(order.createdAt)}
            {isBilledStatus(order.status) ? ' · Suma a facturación' : ' · No suma a facturación'}
          </p>
        </div>
      </header>

      {order.isUnderReview && (
        <section className="bg-tertiary-fixed/60 border border-tertiary-container/30 p-5 font-sans text-sm text-tertiary-container space-y-1">
          <p className="font-semibold uppercase tracking-wider text-xs">Revisión manual de stock</p>
          <p>
            El pedido se creó sin stock libre suficiente. Verificá disponibilidad en taller antes de
            confirmarlo: al marcarlo como cobrado se descuenta el stock físico y se libera la reserva.
          </p>
        </section>
      )}

      <section className="bg-surface-card border border-border-warm p-6 space-y-3">
        <h2 className="font-serif text-xl text-brand-brown">Cambiar estado</h2>
        <OrderStatusActions orderId={order.id} transitions={transitions} />
        <p className="font-sans text-xs text-brand-brown/60">
          Confirmar descuenta stock definitivo (físico y reservado). Cancelar un pedido pendiente libera la reserva; cancelar uno cobrado repone el stock.
        </p>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <section className="xl:col-span-2 space-y-6">
          <div className="bg-surface-card border border-border-warm p-6">
            <h2 className="font-serif text-xl text-brand-brown mb-4">Productos</h2>
            <table className="w-full text-left font-sans text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-brand-brown/60 border-b border-border-warm">
                <tr>
                  <th className="py-2">Producto</th>
                  <th className="py-2 text-right">Cant.</th>
                  <th className="py-2 text-right">Unitario</th>
                  <th className="py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 pr-3">{item.productTitle}</td>
                    <td className="py-2 text-right">{item.quantity}</td>
                    <td className="py-2 text-right">${formatAR(item.unitPrice)}</td>
                    <td className="py-2 text-right">${formatAR(item.unitPrice * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t border-border-warm mt-4 pt-4 space-y-1 font-sans text-sm max-w-xs ml-auto">
              <div className="flex justify-between text-brand-brown/70">
                <span>Subtotal</span>
                <span>${formatAR(order.subtotal)}</span>
              </div>
              {order.couponDiscount > 0 && (
                <div className="flex justify-between text-brand-brown/70">
                  <span>Descuento cupón {order.couponCode ? `(${order.couponCode})` : ''}</span>
                  <span>-${formatAR(order.couponDiscount)}</span>
                </div>
              )}
              {order.paymentDiscount > 0 && (
                <div className="flex justify-between text-brand-brown/70">
                  <span>Descuento medio de pago</span>
                  <span>-${formatAR(order.paymentDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-brand-brown/70">
                <span>Envío</span>
                <span>{order.shippingCost > 0 ? `$${formatAR(order.shippingCost)}` : 'Gratis'}</span>
              </div>
              <div className="flex justify-between font-semibold text-brand-brown text-lg pt-2 border-t border-border-warm">
                <span>Total</span>
                <span>${formatAR(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="bg-surface-card border border-border-warm p-6">
            <h2 className="font-serif text-xl text-brand-brown mb-4">Cliente y entrega</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans text-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-brand-brown/60">Nombre</dt>
                <dd className="text-brand-brown">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-brand-brown/60">Teléfono</dt>
                <dd className="text-brand-brown">
                  <a href={`tel:${order.customerPhone}`} className="underline underline-offset-4">{order.customerPhone}</a>
                </dd>
              </div>
              {order.customerEmail && (
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-brand-brown/60">Email</dt>
                  <dd className="text-brand-brown">{order.customerEmail}</dd>
                </div>
              )}
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-brand-brown/60">Entrega</dt>
                <dd className="text-brand-brown">
                  {DELIVERY_LABELS[order.deliveryType]} — {order.deliveryAddress}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="bg-surface-card border border-border-warm p-6 font-sans text-sm space-y-3">
            <h2 className="font-serif text-xl text-brand-brown">Pago</h2>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-brand-brown/60">Método</p>
              <p className="text-brand-brown">{PAYMENT_LABELS[order.paymentMethod]}</p>
            </div>
            {order.cashTendered !== null && (
              <div>
                <p className="text-[11px] uppercase tracking-wider text-brand-brown/60">Abona con</p>
                <p className="text-brand-brown">${formatAR(order.cashTendered)}</p>
              </div>
            )}
            {order.notes && (
              <div>
                <p className="text-[11px] uppercase tracking-wider text-brand-brown/60">Notas</p>
                <p className="text-brand-brown whitespace-pre-wrap">{order.notes}</p>
              </div>
            )}
          </div>

          <div className="bg-surface-card border border-border-warm p-6 font-sans text-sm space-y-2">
            <h2 className="font-serif text-xl text-brand-brown">Reserva de stock</h2>
            {order.reservationExpiresAt ? (
              <p className="text-brand-brown/70">
                Reserva válida hasta{' '}
                {new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' }).format(order.reservationExpiresAt)}
              </p>
            ) : (
              <p className="text-brand-brown/60">Sin fecha de reserva registrada.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
