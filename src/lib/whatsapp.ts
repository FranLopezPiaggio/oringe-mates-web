import {
  calculateTotals,
  formatAR,
  type DeliveryType,
  type PaymentMethod,
  type TotalsInput,
} from '@/features/checkout/domain/totals';

export { calculateTotals, formatAR };
export type { DeliveryType, PaymentMethod, TotalsInput };

export interface OrderItemInput {
  productId: string;
  title: string;
  category?: string;
  quantity: number;
  unitPrice: number;
  variantDescription?: string;
  variantPrice?: number;
  extras?: { label: string; price: number }[];
}

export type OrderItemPayload = OrderItemInput;

export interface OrderPayload {
  orderNumber: string;
  orderHash: string;
  createdAt: Date | string;
  customerName: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  couponCode?: string | null;
  payWithAmount?: number | null;
  deliveryType: DeliveryType;
  deliveryAddress: string;
  items: OrderItemInput[];
  subtotal: number;
  couponDiscount?: number;
  paymentDiscount?: number;
  shippingCost?: number;
  total: number;
  isUnderReview?: boolean;
  status?: 'PENDING_CONFIRMATION' | 'pending_confirmation';
  itemsSnapshot?: OrderItemInput[];
}

export type CreateOrderResult = OrderPayload;

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  transferencia: 'Transferencia',
  efectivo: 'Efectivo',
  mercadopago: 'Mercado Pago',
  tarjeta: 'Tarjeta',
};

export const DELIVERY_LABELS: Record<DeliveryType, string> = {
  envio_domicilio: 'Envío a domicilio',
  retiro_local: 'Retiro en sucursal',
};

export function formatOrderNumberDisplay(orderNumber: string | number): string {
  const raw = String(orderNumber).trim();
  return /^OM-/i.test(raw) ? raw.toUpperCase() : `OM-${raw}`;
}

export function formatOrderDate(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = String(date.getFullYear()).slice(-2);
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yy} - ${hh}:${min}hs`;
}

export function formatWhatsAppOrderMessage(o: OrderPayload): string {
  const lines: string[] = [
    '¡Hola! Te paso el resumen de mi pedido',
    '',
    `Pedido: #${formatOrderNumberDisplay(o.orderNumber)} / ${o.orderHash}`,
    'Tienda: Origen Mates',
    `Fecha: ${formatOrderDate(o.createdAt)}`,
    `Nombre: ${o.customerName}`,
    `Teléfono: ${o.customerPhone}`,
    '',
    `Forma de pago: ${PAYMENT_LABELS[o.paymentMethod]}`,
    `Código del cupón: ${o.couponCode || 'No aplica'}`,
    `Total: $${formatAR(o.total)}`,
    ...(o.paymentMethod === 'efectivo' && o.payWithAmount ? [`Pago con: $${formatAR(o.payWithAmount)}`] : []),
    '',
    `Entrega: ${DELIVERY_LABELS[o.deliveryType]} (${o.deliveryAddress})`,
    ...(o.isUnderReview
      ? ['', 'Nota: uno o más productos requieren verificación manual de stock en taller.']
      : []),
    '',
    'Confirmación de pedido: Ok',
    '',
    'Mi pedido es:',
    '',
    ...o.items.flatMap((i) => [
      ...(i.category ? [i.category] : []),
      `${i.quantity}x ${i.title}: $${formatAR(i.unitPrice * i.quantity)}`,
      ...(i.variantDescription || (i.extras?.length ?? 0) > 0 ? ['Extras:'] : []),
      ...(i.variantDescription ? [`- ${i.variantDescription}: $${formatAR(i.variantPrice ?? 0)}`] : []),
      ...(i.extras ?? []).map((e) => `- ${e.label}: $${formatAR(e.price)}`),
      '',
    ]),
    '',
    `Subtotal: $${formatAR(o.subtotal)}`,
    ...(o.couponDiscount ? [`Descuento cupón: -$${formatAR(o.couponDiscount)}`] : []),
    ...(o.paymentDiscount ? [`Descuento medio pago: -$${formatAR(o.paymentDiscount)}`] : []),
    ...(o.shippingCost ? [`Envío: $${formatAR(o.shippingCost)}`] : ['Envío: Gratis']),
    `TOTAL: $${formatAR(o.total)}`,
    '',
    'Espero tu respuesta para confirmar mi pedido',
    '',
  ];
  return lines.join('\n');
}

export function normalizeStorePhone(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function buildWhatsAppOrderUrl(order: OrderPayload, storePhone: string): string {
  return buildWhatsAppOrderLink(normalizeStorePhone(storePhone), formatWhatsAppOrderMessage(order));
}

export function buildWhatsAppOrderLink(phone: string, message: string): string {
  return `https://wa.me/${normalizeStorePhone(phone)}?text=${encodeURIComponent(message)}`;
}
