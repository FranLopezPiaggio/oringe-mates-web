import { eq, inArray, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { categories, inventory, orderItems, orders, products } from '@/db/schema';
import { OrderError } from '../domain/orderErrors';
import type {
  CreateOrderRecord,
  OrderProductRecord,
  OrderRepository,
  PersistedOrder,
} from './orderRepository';

export function createDrizzleOrderRepository(): OrderRepository {
  return {
    async findProductsForOrder(productIds: string[]): Promise<OrderProductRecord[]> {
      if (productIds.length === 0) return [];
      const db = getDb();
      const rows = await db
        .select({
          id: products.id,
          title: products.title,
          category: categories.name,
          price: products.price,
          isActive: products.isActive,
          stock: sql<number>`coalesce(${inventory.stock}, 0)`,
          reservedStock: sql<number>`coalesce(${inventory.reservedStock}, 0)`,
        })
        .from(products)
        .leftJoin(categories, eq(categories.id, products.categoryId))
        .leftJoin(inventory, eq(inventory.productId, products.id))
        .where(inArray(products.id, productIds));

      return rows.map((row) => ({
        ...row,
        stock: Number(row.stock),
        reservedStock: Number(row.reservedStock),
      }));
    },

    async createOrderWithReservation(input: CreateOrderRecord): Promise<PersistedOrder> {
      const db = getDb();
      return db.transaction(async (tx) => {
        const productIds = input.items.map((item) => item.productId);
        const inventoryRows = await tx
          .select()
          .from(inventory)
          .where(inArray(inventory.productId, productIds))
          .for('update');
        const inventoryByProduct = new Map(inventoryRows.map((row) => [row.productId, row]));

        for (const item of input.items) {
          const stockRow = inventoryByProduct.get(item.productId);
          const available = stockRow ? stockRow.stock - stockRow.reservedStock : 0;
          if (available < item.quantity) {
            throw new OrderError(
              'INSUFFICIENT_STOCK',
              `No hay stock suficiente de "${item.title}".`,
            );
          }
        }

        for (const item of input.items) {
          await tx
            .update(inventory)
            .set({ reservedStock: sql`${inventory.reservedStock} + ${item.quantity}` })
            .where(eq(inventory.productId, item.productId));
        }

        const [order] = await tx
          .insert(orders)
          .values({
            orderHash: input.orderHash,
            status: 'PENDING_CONFIRMATION',
            customerName: input.customerName,
            customerPhone: input.customerPhone,
            customerEmail: input.customerEmail ?? null,
            deliveryType: input.deliveryType,
            deliveryAddress: input.deliveryAddress,
            paymentMethod: input.paymentMethod,
            couponCode: input.couponCode,
            couponDiscount: input.couponDiscount,
            paymentDiscount: input.paymentDiscount,
            cashTendered: input.payWithAmount ?? null,
            subtotal: input.subtotal,
            shippingCost: input.shippingCost,
            total: input.total,
            reservationExpiresAt: input.reservationExpiresAt,
          })
          .returning({ id: orders.id, orderNumber: orders.orderNumber, orderHash: orders.orderHash });

        await tx.insert(orderItems).values(
          input.items.map((item) => ({
            orderId: order.id,
            productId: item.productId,
            productTitle: item.title,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            variantDetails: item.extras ?? item.variantDescription
              ? {
                  variantDescription: item.variantDescription ?? null,
                  variantPrice: item.variantPrice ?? null,
                  extras: item.extras ?? [],
                }
              : null,
          })),
        );

        return order;
      });
    },
  };
}
