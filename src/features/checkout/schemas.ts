import { z } from 'zod';

export const orderItemSchema = z.object({
  productId: z.string().trim().min(1, 'Producto inválido'),
  quantity: z.number().int().min(1).max(99, 'Máximo 99 unidades por producto'),
});

const checkoutBaseSchema = z.object({
  customerName: z.string().trim().min(2, 'Ingresá tu nombre y apellido'),
  customerPhone: z
    .string()
    .trim()
    .min(6, 'Ingresá un teléfono válido')
    .regex(/^[0-9+\s()-]{6,20}$/, 'Teléfono inválido'),
  deliveryType: z.enum(['envio_domicilio', 'retiro_local']),
  deliveryAddress: z.string().trim().optional().default(''),
  paymentMethod: z.enum(['transferencia', 'efectivo']),
  couponCode: z.string().trim().optional().nullable(),
  payWithAmount: z.number().positive().optional().nullable(),
});

type CheckoutBase = z.infer<typeof checkoutBaseSchema>;

function refineCheckout(value: CheckoutBase, ctx: z.RefinementCtx) {
  if (value.deliveryType === 'envio_domicilio' && value.deliveryAddress.length < 4) {
    ctx.addIssue({
      code: 'custom',
      path: ['deliveryAddress'],
      message: 'Ingresá dirección, altura y localidad',
    });
  }
}

export const checkoutFormSchema = checkoutBaseSchema.superRefine(refineCheckout);

export const createOrderSchema = checkoutBaseSchema
  .extend({
    items: z.array(orderItemSchema).min(1, 'El carrito está vacío'),
  })
  .superRefine(refineCheckout);

export type CheckoutFormInput = z.infer<typeof checkoutFormSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
