import { describe, it, expect, vi } from 'vitest';
import { AdminError } from '@/features/admin/domain/errors';
import type { OrderStatus, StockEffect } from '../../domain/orderStatus';
import { getStockEffect } from '../../domain/orderStatus';
import type { AdminOrderDetail, OrderAdminRepository } from '../orderAdminRepository';
import { transitionOrder } from '../transitionOrder';

function makeRepo(initialStatus: OrderStatus | null) {
  let status = initialStatus;
  const effects: StockEffect[] = [];

  const order: AdminOrderDetail = {
    id: 'order-1',
    orderNumber: 1001,
    orderHash: 'AAAA-BBBB-CCCC',
    status: initialStatus ?? 'PENDING_CONFIRMATION',
    customerName: 'Test',
    customerPhone: '3764000000',
    customerEmail: null,
    deliveryType: 'retiro_local',
    deliveryAddress: 'Retiro en local',
    notes: null,
    paymentMethod: 'transferencia',
    couponCode: null,
    couponDiscount: 0,
    paymentDiscount: 0,
    cashTendered: null,
    subtotal: 45000,
    shippingCost: 0,
    total: 45000,
    isUnderReview: false,
    reservationExpiresAt: null,
    createdAt: new Date(),
    items: [],
  };

  const applyTransition = vi.fn(
    async (_orderId: string, from: OrderStatus, to: OrderStatus) => {
      if (!status) return null;
      effects.push(getStockEffect(from, to));
      status = to;
      return { ...order, status: to };
    },
  );

  const repo: OrderAdminRepository = {
    getOrderById: vi.fn(async () => (status ? { ...order, status } : null)),
    applyTransition,
    listOrders: vi.fn(async () => []),
  };

  return { repo, applyTransition, effects };
}

describe('transitionOrder', () => {
  it('confirma un pedido pendiente con efecto confirm', async () => {
    const { repo, effects } = makeRepo('PENDING_CONFIRMATION');
    const result = await transitionOrder('order-1', 'CONFIRMED', repo);
    expect(result.order.status).toBe('CONFIRMED');
    expect(result.effect).toBe('confirm');
    expect(effects).toEqual(['confirm']);
  });

  it('despacha un pedido confirmado sin mover stock', async () => {
    const { repo } = makeRepo('CONFIRMED');
    const result = await transitionOrder('order-1', 'SHIPPED', repo);
    expect(result.order.status).toBe('SHIPPED');
    expect(result.effect).toBe('none');
  });

  it('libera reserva al cancelar pendiente y repone stock al cancelar confirmado', async () => {
    const pending = makeRepo('PENDING_CONFIRMATION');
    expect((await transitionOrder('order-1', 'CANCELLED', pending.repo)).effect).toBe('release');

    const confirmed = makeRepo('CONFIRMED');
    expect((await transitionOrder('order-1', 'CANCELLED', confirmed.repo)).effect).toBe('restore');
  });

  it('rechaza transiciones inválidas, estados repetidos y pedidos inexistentes', async () => {
    const pending = makeRepo('PENDING_CONFIRMATION');
    await expect(transitionOrder('order-1', 'SHIPPED', pending.repo)).rejects.toMatchObject({
      code: 'INVALID_TRANSITION',
    });
    await expect(transitionOrder('order-1', 'PENDING_CONFIRMATION', pending.repo)).rejects.toMatchObject({
      code: 'INVALID_TRANSITION',
    });
    expect(pending.applyTransition).not.toHaveBeenCalled();

    const missing = makeRepo(null);
    await expect(transitionOrder('order-1', 'CONFIRMED', missing.repo)).rejects.toBeInstanceOf(AdminError);
  });
});
