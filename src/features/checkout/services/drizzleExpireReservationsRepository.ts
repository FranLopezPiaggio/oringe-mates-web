import { and, eq, isNotNull, lte } from 'drizzle-orm';
import { getDb } from '@/db';
import { inventory, orderItems, orders } from '@/db/schema';
import type { ExpireReservationsRepository } from './expireReservations';

const MAX_ORDERS_PER_RUN = 200;

export function createDrizzleExpireReservationsRepository(): ExpireReservationsRepository {
  return {
    async findExpiredPendingOrderIds(now: Date): Promise<string[]> {
      const db = getDb();
      const rows = await db
        .select({ id: orders.id })
        .from(orders)
        .where(
          and(
            eq(orders.status, 'PENDING_CONFIRMATION'),
            isNotNull(orders.reservationExpiresAt),
            lte(orders.reservationExpiresAt, now),
          ),
        )
        .limit(MAX_ORDERS_PER_RUN);
      return rows.map((row) => row.id);
    },

    async cancelExpiredOrder(orderId: string, now: Date): Promise<boolean> {
      const db = getDb();
      return db.transaction(async (tx) => {
        const [order] = await tx
          .select()
          .from(orders)
          .where(eq(orders.id, orderId))
          .for('update')
          .limit(1);
        if (!order) return false;
        if (order.status !== 'PENDING_CONFIRMATION') return false;
        if (!order.reservationExpiresAt || order.reservationExpiresAt.getTime() > now.getTime()) {
          return false;
        }

        const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
        for (const item of items) {
          if (!item.productId) continue;
          const [stockRow] = await tx
            .select()
            .from(inventory)
            .where(eq(inventory.productId, item.productId))
            .for('update')
            .limit(1);
          if (!stockRow) continue;
          await tx
            .update(inventory)
            .set({ reservedStock: Math.max(0, stockRow.reservedStock - item.quantity) })
            .where(eq(inventory.productId, item.productId));
        }

        await tx
          .update(orders)
          .set({ status: 'CANCELLED', updatedAt: now })
          .where(eq(orders.id, orderId));

        return true;
      });
    },
  };
}
