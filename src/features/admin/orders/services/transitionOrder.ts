import { AdminError } from '@/features/admin/domain/errors';
import {
  canTransition,
  getStockEffect,
  type OrderStatus,
  type StockEffect,
} from '../domain/orderStatus';
import type { AdminOrderDetail, OrderAdminRepository } from './orderAdminRepository';

export interface TransitionResult {
  order: AdminOrderDetail;
  effect: StockEffect;
}

export async function transitionOrder(
  orderId: string,
  nextStatus: OrderStatus,
  repo: OrderAdminRepository,
): Promise<TransitionResult> {
  const current = await repo.getOrderById(orderId);
  if (!current) throw new AdminError('NOT_FOUND', 'Pedido no encontrado.');

  if (current.status === nextStatus) {
    throw new AdminError('INVALID_TRANSITION', 'El pedido ya está en ese estado.');
  }

  if (!canTransition(current.status, nextStatus)) {
    throw new AdminError(
      'INVALID_TRANSITION',
      'No se puede pasar el pedido a ese estado desde su estado actual.',
    );
  }

  const effect = getStockEffect(current.status, nextStatus);
  const updated = await repo.applyTransition(orderId, current.status, nextStatus);
  if (!updated) throw new AdminError('NOT_FOUND', 'Pedido no encontrado.');
  return { order: updated, effect };
}
