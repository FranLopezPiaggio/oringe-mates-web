import { and, desc, eq, gte, inArray, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { inventory, orderItems, orders, products } from '@/db/schema';

const BILLED_STATUSES = ['CONFIRMED', 'SHIPPED'] as const;

export interface TopProductMetric {
  title: string;
  units: number;
  revenue: number;
}

export interface LowStockAlert {
  productId: string;
  title: string;
  sku: string;
  stock: number;
  reservedStock: number;
  available: number;
  isOut: boolean;
}

export interface DashboardMetrics {
  totalRevenue: number;
  billedOrders: number;
  averageTicket: number;
  last30DaysRevenue: number;
  last30DaysOrders: number;
  pendingConfirmationCount: number;
  pendingShipmentCount: number;
  topProducts: TopProductMetric[];
  lowStock: LowStockAlert[];
  lowStockThreshold: number;
}

export function getLowStockThreshold(): number {
  const raw = Number(process.env.LOW_STOCK_THRESHOLD);
  return Number.isFinite(raw) && raw >= 0 ? raw : 3;
}

export function filterLowStock(
  rows: { productId: string; title: string; sku: string; stock: number; reservedStock: number }[],
  threshold: number,
): LowStockAlert[] {
  return rows
    .map((row) => {
      const available = row.stock - row.reservedStock;
      return { ...row, available, isOut: row.stock <= 0 };
    })
    .filter((row) => row.available <= threshold)
    .sort((a, b) => a.available - b.available);
}

export async function getDashboardMetrics(now: Date = new Date()): Promise<DashboardMetrics> {
  const db = getDb();
  const threshold = getLowStockThreshold();
  const since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [billed] = await db
    .select({
      revenue: sql<string>`coalesce(sum(${orders.total}), 0)`,
      count: sql<string>`count(*)`,
    })
    .from(orders)
    .where(inArray(orders.status, [...BILLED_STATUSES]));

  const totalRevenue = Number(billed?.revenue ?? 0);
  const billedOrders = Number(billed?.count ?? 0);

  const [recent] = await db
    .select({
      revenue: sql<string>`coalesce(sum(${orders.total}), 0)`,
      count: sql<string>`count(*)`,
    })
    .from(orders)
    .where(and(inArray(orders.status, [...BILLED_STATUSES]), gte(orders.createdAt, since)));

  const statusRows = await db
    .select({ status: orders.status, count: sql<string>`count(*)` })
    .from(orders)
    .groupBy(orders.status);
  const countByStatus = new Map(statusRows.map((row) => [row.status, Number(row.count)]));

  const topRows = await db
    .select({
      title: orderItems.productTitle,
      units: sql<string>`coalesce(sum(${orderItems.quantity}), 0)`,
      revenue: sql<string>`coalesce(sum(${orderItems.unitPrice} * ${orderItems.quantity}), 0)`,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(inArray(orders.status, [...BILLED_STATUSES]))
    .groupBy(orderItems.productTitle)
    .orderBy(desc(sql`sum(${orderItems.quantity})`))
    .limit(10);

  const inventoryRows = await db
    .select({
      productId: inventory.productId,
      title: products.title,
      sku: inventory.sku,
      stock: inventory.stock,
      reservedStock: inventory.reservedStock,
    })
    .from(inventory)
    .innerJoin(products, eq(products.id, inventory.productId))
    .where(eq(products.isActive, true));

  return {
    totalRevenue,
    billedOrders,
    averageTicket: billedOrders > 0 ? Math.round(totalRevenue / billedOrders) : 0,
    last30DaysRevenue: Number(recent?.revenue ?? 0),
    last30DaysOrders: Number(recent?.count ?? 0),
    pendingConfirmationCount: countByStatus.get('PENDING_CONFIRMATION') ?? 0,
    pendingShipmentCount: countByStatus.get('CONFIRMED') ?? 0,
    topProducts: topRows.map((row) => ({
      title: row.title,
      units: Number(row.units),
      revenue: Number(row.revenue),
    })),
    lowStock: filterLowStock(inventoryRows, threshold),
    lowStockThreshold: threshold,
  };
}
