export type PaymentMethod = 'transferencia' | 'efectivo' | 'mercadopago' | 'tarjeta';
export type DeliveryType = 'envio_domicilio' | 'retiro_local';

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
  status?: 'pending_confirmation';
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

export interface TotalsInput {
  couponCode?: string | null;
  paymentMethod: PaymentMethod;
  deliveryType: DeliveryType;
}

const FREE_SHIPPING_THRESHOLD = 80000;
const FLAT_SHIPPING_COST = 5000;

export function calculateTotals(
  subtotal: number,
  { couponCode, paymentMethod, deliveryType }: TotalsInput,
): { couponDiscount: number; paymentDiscount: number; shippingCost: number; total: number } {
  const couponDiscount =
    couponCode?.trim().toUpperCase() === 'ORIGEN10' ? Math.round(subtotal * 0.1) : 0;
  const paymentDiscount =
    paymentMethod === 'transferencia' ? Math.round((subtotal - couponDiscount) * 0.15) : 0;
  const shippingCost =
    deliveryType === 'retiro_local' ? 0 : subtotal - couponDiscount - paymentDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
  return { couponDiscount, paymentDiscount, shippingCost, total: Math.max(0, subtotal - couponDiscount - paymentDiscount + shippingCost) };
}

export function formatAR(n: number): string {
  return n.toLocaleString('es-AR');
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
    `Pedido: #${o.orderNumber} / ${o.orderHash}`,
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
