'use server';

import { OrderError, type OrderErrorCode } from '../domain/orderErrors';
import { createOrderWithRepository } from '../services/createOrderService';
import { createDrizzleOrderRepository } from '../services/drizzleOrderRepository';
import type { OrderPayload } from '@/lib/whatsapp';

export type CreateOrderActionResult =
  | { ok: true; order: OrderPayload }
  | {
      ok: false;
      code: OrderErrorCode;
      message: string;
      fieldErrors?: Record<string, string>;
    };

export async function createOrder(input: unknown): Promise<CreateOrderActionResult> {
  try {
    const order = await createOrderWithRepository(input, createDrizzleOrderRepository());
    return { ok: true, order };
  } catch (error) {
    if (error instanceof OrderError) {
      return {
        ok: false,
        code: error.code,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }
    return {
      ok: false,
      code: 'PERSISTENCE_ERROR',
      message: 'No pudimos crear tu pedido. Intentá de nuevo en unos minutos.',
    };
  }
}
