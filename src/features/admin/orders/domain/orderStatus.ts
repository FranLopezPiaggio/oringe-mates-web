export type OrderStatus = 'PENDING_CONFIRMATION' | 'CONFIRMED' | 'SHIPPED' | 'CANCELLED';

export const ORDER_STATUSES: OrderStatus[] = [
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'SHIPPED',
  'CANCELLED',
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_CONFIRMATION: 'Pendiente de confirmación',
  CONFIRMED: 'Cobrado / Confirmado',
  SHIPPED: 'Despachado',
  CANCELLED: 'Cancelado',
};

export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING_CONFIRMATION: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: [],
  CANCELLED: [],
};

export type StockEffect = 'confirm' | 'release' | 'restore' | 'none';

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getStockEffect(from: OrderStatus, to: OrderStatus): StockEffect {
  if (from === 'PENDING_CONFIRMATION' && to === 'CONFIRMED') return 'confirm';
  if (from === 'PENDING_CONFIRMATION' && to === 'CANCELLED') return 'release';
  if (from === 'CONFIRMED' && to === 'CANCELLED') return 'restore';
  return 'none';
}

export function isBilledStatus(status: OrderStatus): boolean {
  return status === 'CONFIRMED' || status === 'SHIPPED';
}
