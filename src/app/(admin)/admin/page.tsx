import Link from 'next/link';
import { getDashboardMetrics, type DashboardMetrics } from '@/features/admin/services/adminQueries';
import { formatAR } from '@/features/checkout/domain/totals';

export const dynamic = 'force-dynamic';

function KpiCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="bg-surface-card border border-border-warm p-5">
      <p className="font-sans text-[11px] uppercase tracking-wider text-brand-brown/60">{label}</p>
      <p className="font-serif text-3xl text-brand-brown mt-2">{value}</p>
      {hint && <p className="font-sans text-xs text-brand-brown/60 mt-1">{hint}</p>}
    </div>
  );
}

export default async function AdminDashboardPage() {
  let metrics: DashboardMetrics | null = null;
  let loadError = false;

  try {
    metrics = await getDashboardMetrics();
  } catch {
    loadError = true;
  }

  if (loadError || !metrics) {
    return (
      <div className="space-y-4">
        <h1 className="font-serif text-3xl text-brand-brown">Dashboard</h1>
        <div className="bg-surface-card border border-border-warm p-6 max-w-2xl">
          <p className="font-sans text-sm text-brand-brown/80">
            No pudimos leer la base de datos. Verificá que <code>DATABASE_URL</code> esté configurada y que
            las migraciones se hayan aplicado con <code>npm run db:migrate</code>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <header>
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-1">Backoffice</p>
        <h1 className="font-serif text-3xl md:text-4xl text-brand-brown">Dashboard</h1>
        <p className="font-sans text-sm text-brand-brown/70 mt-1">
          Los KPI de facturación consideran únicamente pedidos cobrados (confirmados o despachados).
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <KpiCard label="Facturación total" value={`$${formatAR(metrics.totalRevenue)}`} hint={`${metrics.billedOrders} pedidos cobrados`} />
        <KpiCard label="Ticket promedio" value={`$${formatAR(metrics.averageTicket)}`} />
        <KpiCard
          label="Últimos 30 días"
          value={`$${formatAR(metrics.last30DaysRevenue)}`}
          hint={`${metrics.last30DaysOrders} pedidos cobrados`}
        />
        <KpiCard label="Pendientes de cobro" value={String(metrics.pendingConfirmationCount)} hint="Estado pendiente de confirmación" />
        <KpiCard label="Pendientes de envío" value={String(metrics.pendingShipmentCount)} hint="Cobrados sin despachar" />
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <div className="bg-surface-card border border-border-warm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl text-brand-brown">Top 10 productos más vendidos</h2>
            <Link href="/admin/pedidos" className="font-sans text-xs uppercase tracking-wider text-brand-olive hover:text-brand-brown">
              Ver pedidos →
            </Link>
          </div>
          {metrics.topProducts.length === 0 ? (
            <p className="font-sans text-sm text-brand-brown/60">Todavía no hay ventas cobradas.</p>
          ) : (
            <table className="w-full text-left font-sans text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-brand-brown/60 border-b border-border-warm">
                <tr>
                  <th className="py-2">Producto</th>
                  <th className="py-2 text-right">Unidades</th>
                  <th className="py-2 text-right">Facturado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {metrics.topProducts.map((product) => (
                  <tr key={product.title}>
                    <td className="py-2 pr-3">{product.title}</td>
                    <td className="py-2 text-right">{product.units}</td>
                    <td className="py-2 text-right">${formatAR(product.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-surface-card border border-border-warm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl text-brand-brown">Alertas de stock</h2>
            <span className="font-sans text-xs text-brand-brown/60">Umbral: ≤ {metrics.lowStockThreshold} disp.</span>
          </div>
          {metrics.lowStock.length === 0 ? (
            <p className="font-sans text-sm text-brand-brown/60">Todo el catálogo activo tiene stock suficiente.</p>
          ) : (
            <table className="w-full text-left font-sans text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-brand-brown/60 border-b border-border-warm">
                <tr>
                  <th className="py-2">Producto</th>
                  <th className="py-2">SKU</th>
                  <th className="py-2 text-right">Físico</th>
                  <th className="py-2 text-right">Reservado</th>
                  <th className="py-2 text-right">Disponible</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {metrics.lowStock.map((item) => (
                  <tr key={item.productId}>
                    <td className="py-2 pr-3">{item.title}</td>
                    <td className="py-2 pr-3 text-xs text-brand-brown/70">{item.sku}</td>
                    <td className="py-2 text-right">{item.stock}</td>
                    <td className="py-2 text-right">{item.reservedStock}</td>
                    <td className={`py-2 text-right font-semibold ${item.isOut ? 'text-error' : 'text-brand-olive'}`}>
                      {item.isOut ? 'Agotado' : item.available}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
