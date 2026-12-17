'use server';

import { z } from 'zod';
import { calculateTotals, OrderPayload } from '@/lib/whatsapp';

const itemSchema = z.object({
  productId: z.string().min(1),
  title: z.string().min(1),
  category: z.string().optional(),
  quantity: z.number().int().min(1),
  unitPrice: z.number().min(0),
  variantDescription: z.string().optional(),
  variantPrice: z.number().min(0).optional(),
});

const checkoutSchema = z
  .object({
    customerName: z.string().trim().min(2, 'Nombre requerido'),
    customerPhone: z.string().trim().min(6, 'Teléfono requerido'),
    paymentMethod: z.enum(['transferencia', 'efectivo', 'mercadopago', 'tarjeta']),
    couponCode: z.string().trim().optional().nullable(),
    payWithAmount: z.number().positive().optional().nullable(),
    deliveryType: z.enum(['envio_domicilio', 'retiro_local']),
    deliveryAddress: z.string().trim(),
    items: z.array(itemSchema).min(1, 'El carrito está vacío'),
  })
  .refine((v) => (v.deliveryType === 'envio_domicilio' ? v.deliveryAddress.length >= 4 : true), {
    message: 'Dirección requerida para envío a domicilio',
    path: ['deliveryAddress'],
  });

export type CreateOrderInput = z.infer<typeof checkoutSchema>;

function makeHash(): string {
  const chunk = () =>
    Array.from({ length: 4 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  return `${chunk()}-${chunk()}-${chunk()}`;
}

export async function createOrder(input: CreateOrderInput): Promise<OrderPayload> {
  const data = checkoutSchema.parse(input);
  const subtotal = data.items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
  const { couponDiscount, paymentDiscount, shippingCost, total } = calculateTotals(subtotal, {
    couponCode: data.couponCode,
    paymentMethod: data.paymentMethod,
    deliveryType: data.deliveryType,
  });

  const order: OrderPayload = {
    orderNumber: Date.now().toString().slice(-5),
    orderHash: makeHash(),
    createdAt: new Date(),
    customerName: data.customerName,
    customerPhone: data.customerPhone,
    paymentMethod: data.paymentMethod,
    couponCode: data.couponCode?.trim() || null,
    payWithAmount: data.payWithAmount ?? null,
    deliveryType: data.deliveryType,
    deliveryAddress: data.deliveryType === 'retiro_local' ? 'Retiro en local' : data.deliveryAddress,
    items: data.items,
    subtotal,
    couponDiscount,
    paymentDiscount,
    shippingCost,
    total,
    status: 'pending_confirmation',
    itemsSnapshot: data.items,
    // TODO: insertar en Supabase tabla `orders` con status='pending_confirmation'
    // e items_snapshot JSONB cuando la DB esté aprovisionada (src/db).
  };

  return order;
}
