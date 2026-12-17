export function formatAR(n: number): string {
  return n.toLocaleString('es-AR');
}

export type PaymentMethod = 'transferencia' | 'efectivo' | 'mercadopago' | 'tarjeta';
export type DeliveryType = 'envio_domicilio' | 'retiro_local';

export interface TotalsInput {
  couponCode?: string | null;
  paymentMethod: PaymentMethod;
  deliveryType: DeliveryType;
}

export const FREE_SHIPPING_THRESHOLD = 80000;
export const FLAT_SHIPPING_COST = 5000;
export const TRANSFER_DISCOUNT_RATE = 0.15;
export const COUPONS: Record<string, number> = { ORIGEN10: 0.1 };

export function normalizeCoupon(code?: string | null): string | null {
  const normalized = code?.trim().toUpperCase();
  return normalized ? normalized : null;
}

export function getCouponRate(code?: string | null): number {
  const normalized = normalizeCoupon(code);
  return normalized ? (COUPONS[normalized] ?? 0) : 0;
}

export function isValidCoupon(code?: string | null): boolean {
  return getCouponRate(code) > 0;
}

export function calculateTotals(
  subtotal: number,
  { couponCode, paymentMethod, deliveryType }: TotalsInput,
): { couponDiscount: number; paymentDiscount: number; shippingCost: number; total: number } {
  const couponDiscount = Math.round(subtotal * getCouponRate(couponCode));
  const paymentDiscount =
    paymentMethod === 'transferencia'
      ? Math.round((subtotal - couponDiscount) * TRANSFER_DISCOUNT_RATE)
      : 0;
  const net = subtotal - couponDiscount - paymentDiscount;
  const shippingCost =
    deliveryType === 'retiro_local' || net >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
  return {
    couponDiscount,
    paymentDiscount,
    shippingCost,
    total: Math.max(0, net + shippingCost),
  };
}
