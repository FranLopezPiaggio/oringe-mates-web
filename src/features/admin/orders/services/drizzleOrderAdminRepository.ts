import { desc, eq, inArray } from 'drizzle-orm';
import { getDb } from '@/db';
import { inventory, orderItems, orders } from '@/db/schema';
import { AdminError } from '@/features/admin/domain/errors';
import { getStockEffect, type OrderStatus } from '../domain/orderStatus';
import type {
  AdminOrderDetail,
  AdminOrderSummary,
  OrderAdminRepository,
} from './orderAdminRepository';

function toDetail(order: typeof orders.$inferSelect, items: (typeof orderItems.$inferSelect)[]): AdminOrderDetail {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    orderHash: order.orderHash,
    status: order.status as OrderStatus,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    deliveryType: order.deliveryType,
    deliveryAddress: order.deliveryAddress,
    notes: order.notes,
    paymentMethod: order.paymentMethod,
    couponCode: order.couponCode,
    couponDiscount: order.couponDiscount,
    paymentDiscount: order.paymentDiscount,
    cashTendered: order.cashTendered,
    subtotal: order.subtotal,
    shippingCost: order.shippingCost,
    total: order.total,
    isUnderReview: order.isUnderReview,
    reservationExpiresAt: order.reservationExpiresAt,
    createdAt: order.createdAt,
    items: items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productTitle: item.productTitle,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      variantDetails: item.variantDetails,
    })),
  };
}

export function createDrizzleOrderAdminRepository(): OrderAdminRepository {
  return {
    async getOrderById(id: string): Promise<AdminOrderDetail | null> {
      const db = getDb();
      const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
      if (!order) return null;
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
      return toDetail(order, items);
    },

    async listOrders(status?: OrderStatus): Promise<AdminOrderSummary[]> {
      const db = getDb();
      const rows = await db
        .select({
          id: orders.id,
          orderNumber: orders.orderNumber,
          customerName: orders.customerName,
          status: orders.status,
          total: orders.total,
          isUnderReview: orders.isUnderReview,
          createdAt: orders.createdAt,
        })
        .from(orders)
        .where(status ? eq(orders.status, status) : undefined)
        .orderBy(desc(orders.createdAt))
        .limit(200);

      return rows.map((row) => ({ ...row, status: row.status as OrderStatus }));
    },

    async applyTransition(
      orderId: string,
      fromStatus: OrderStatus,
      toStatus: OrderStatus,
    ): Promise<AdminOrderDetail | null> {
      const db = getDb();
      return db.transaction(async (tx) => {
        const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).for('update').limit(1);
        if (!order) return null;
        if (order.status !== fromStatus) {
          throw new AdminError('CONFLICT', 'El pedido cambió de estado. Recargá la página.');
        }

        const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
        const effect = getStockEffect(fromStatus, toStatus);

        if (effect !== 'none') {
          const productIds = items
            .map((item) => item.productId)
            .filter((id): id is string => Boolean(id));
          if (productIds.length > 0) {
            const inventoryRows = await tx
              .select()
              .from(inventory)
              .where(inArray(inventory.productId, productIds))
              .for('update');
            const byProduct = new Map(inventoryRows.map((row) => [row.productId, row]));

            for (const item of items) {
              if (!item.productId) continue;
              const stockRow = byProduct.get(item.productId);
              if (!stockRow) continue;
              if (effect === 'confirm') {
                if (stockRow.stock < item.quantity) {
                  throw new AdminError(
                    'INSUFFICIENT_STOCK',
                    `Stock físico insuficiente para "${item.productTitle}".`,
                  );
                }
                await tx
                  .update(inventory)
                  .set({
                    stock: stockRow.stock - item.quantity,
                    reservedStock: Math.max(0, stockRow.reservedStock - item.quantity),
                  })
                  .where(eq(inventory.productId, item.productId));
              } else if (effect === 'release') {
                await tx
                  .update(inventory)
                  .set({ reservedStock: Math.max(0, stockRow.reservedStock - item.quantity) })
                  .where(eq(inventory.productId, item.productId));
              } else if (effect === 'restore') {
                await tx
                  .update(inventory)
                  .set({ stock: stockRow.stock + item.quantity })
                  .where(eq(inventory.productId, item.productId));
              }
            }
          }
        }

        const [updated] = await tx
          .update(orders)
          .set({ status: toStatus, updatedAt: new Date() })
          .where(eq(orders.id, orderId))
          .returning();

        return toDetail(updated, items);
      });
    },
  };
}
