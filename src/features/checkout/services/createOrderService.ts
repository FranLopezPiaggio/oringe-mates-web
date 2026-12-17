import { isValidCoupon, normalizeCoupon, calculateTotals } from '../domain/totals';
import { OrderError } from '../domain/orderErrors';
import { createOrderSchema } from '../schemas';
import type { OrderRepository } from './orderRepository';
import type { OrderItemInput, OrderPayload } from '@/lib/whatsapp';

export const RESERVATION_TTL_MS = 24 * 60 * 60 * 1000;

const HASH_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generateOrderHash(): string {
  const chunk = () =>
    Array.from({ length: 4 }, () => HASH_ALPHABET[Math.floor(Math.random() * HASH_ALPHABET.length)]).join('');
  return `${chunk()}-${chunk()}-${chunk()}`;
}

export async function createOrderWithRepository(
  rawInput: unknown,
  repo: OrderRepository,
  now: Date = new Date(),
): Promise<OrderPayload> {
  const parsed = createOrderSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || 'form';
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    throw new OrderError('VALIDATION_ERROR', 'Revisá los datos del pedido.', fieldErrors);
  }

  const input = parsed.data;
  const quantityById = new Map<string, number>();
  for (const item of input.items) {
    quantityById.set(item.productId, (quantityById.get(item.productId) ?? 0) + item.quantity);
  }

  const productIds = [...quantityById.keys()];
  const records = await repo.findProductsForOrder(productIds);
  const recordById = new Map(records.map((record) => [record.id, record]));

  const items: OrderItemInput[] = [];
  for (const productId of productIds) {
    const record = recordById.get(productId);
    if (!record || !record.isActive) {
      throw new OrderError(
        'PRODUCT_NOT_FOUND',
        'Uno de los productos del carrito ya no está disponible.',
      );
    }
    const quantity = quantityById.get(productId)!;
    const available = Math.max(0, record.stock - record.reservedStock);
    if (available < quantity) {
      throw new OrderError(
        'INSUFFICIENT_STOCK',
        record.stock <= 0
          ? `"${record.title}" está agotado.`
          : `No hay stock suficiente de "${record.title}" (disponible: ${available}).`,
      );
    }
    items.push({
      productId: record.id,
      title: record.title,
      category: record.category ?? undefined,
      quantity,
      unitPrice: record.price,
    });
  }

  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const couponCode = isValidCoupon(input.couponCode) ? normalizeCoupon(input.couponCode) : null;
  const payWithAmount = input.paymentMethod === 'efectivo' ? (input.payWithAmount ?? null) : null;

  const { couponDiscount, paymentDiscount, shippingCost, total } = calculateTotals(subtotal, {
    couponCode,
    paymentMethod: input.paymentMethod,
    deliveryType: input.deliveryType,
  });

  const orderHash = generateOrderHash();
  const reservationExpiresAt = new Date(now.getTime() + RESERVATION_TTL_MS);
  const deliveryAddress =
    input.deliveryType === 'retiro_local' ? 'Retiro en local' : input.deliveryAddress;

  const persisted = await repo.createOrderWithReservation({
    orderHash,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    deliveryType: input.deliveryType,
    deliveryAddress,
    paymentMethod: input.paymentMethod,
    couponCode,
    couponDiscount,
    paymentDiscount,
    payWithAmount,
    subtotal,
    shippingCost,
    total,
    reservationExpiresAt,
    items,
  });

  return {
    orderNumber: String(persisted.orderNumber),
    orderHash: persisted.orderHash,
    createdAt: now,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    paymentMethod: input.paymentMethod,
    couponCode,
    payWithAmount,
    deliveryType: input.deliveryType,
    deliveryAddress,
    items,
    subtotal,
    couponDiscount,
    paymentDiscount,
    shippingCost,
    total,
    status: 'PENDING_CONFIRMATION',
    itemsSnapshot: items,
  };
}
