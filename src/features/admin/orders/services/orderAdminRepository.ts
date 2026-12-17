import type { OrderStatus } from '../domain/orderStatus';

export interface AdminOrderItem {
  id: string;
  productId: string | null;
  productTitle: string;
  unitPrice: number;
  quantity: number;
  variantDetails: unknown;
}

export interface AdminOrderDetail {
  id: string;
  orderNumber: number;
  orderHash: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  deliveryType: 'envio_domicilio' | 'retiro_local';
  deliveryAddress: string;
  notes: string | null;
  paymentMethod: 'transferencia' | 'efectivo' | 'mercadopago' | 'tarjeta';
  couponCode: string | null;
  couponDiscount: number;
  paymentDiscount: number;
  cashTendered: number | null;
  subtotal: number;
  shippingCost: number;
  total: number;
  isUnderReview: boolean;
  reservationExpiresAt: Date | null;
  createdAt: Date;
  items: AdminOrderItem[];
}

export interface AdminOrderSummary {
  id: string;
  orderNumber: number;
  customerName: string;
  status: OrderStatus;
  total: number;
  isUnderReview: boolean;
  createdAt: Date;
}

export interface OrderAdminRepository {
  getOrderById(id: string): Promise<AdminOrderDetail | null>;
  applyTransition(
    orderId: string,
    fromStatus: OrderStatus,
    toStatus: OrderStatus,
  ): Promise<AdminOrderDetail | null>;
  listOrders(status?: OrderStatus): Promise<AdminOrderSummary[]>;
}
