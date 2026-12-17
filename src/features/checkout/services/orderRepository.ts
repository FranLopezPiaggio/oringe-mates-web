import type { DeliveryType, PaymentMethod } from '../domain/totals';
import type { OrderItemInput } from '@/lib/whatsapp';

export interface OrderProductRecord {
  id: string;
  title: string;
  category: string | null;
  price: number;
  isActive: boolean;
  stock: number;
  reservedStock: number;
}

export interface CreateOrderRecord {
  orderHash: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  deliveryType: DeliveryType;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  couponCode: string | null;
  couponDiscount: number;
  paymentDiscount: number;
  payWithAmount?: number | null;
  subtotal: number;
  shippingCost: number;
  total: number;
  isUnderReview: boolean;
  reservationExpiresAt: Date;
  items: OrderItemInput[];
}

export interface PersistedOrder {
  id: string;
  orderNumber: number;
  orderHash: string;
}

export interface OrderRepository {
  findProductsForOrder(productIds: string[]): Promise<OrderProductRecord[]>;
  createOrderWithReservation(input: CreateOrderRecord): Promise<PersistedOrder>;
}
