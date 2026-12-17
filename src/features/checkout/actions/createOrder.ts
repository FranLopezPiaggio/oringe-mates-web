'use server';

import { OrderError, type OrderErrorCode } from '../domain/orderErrors';
import { createOrderWithRepository } from '../services/createOrderService';
import { createDrizzleOrderRepository } from '../services/drizzleOrderRepository';
import type { OrderPayload } from '@/lib/whatsapp';
import { checkRateLimit } from '@/lib/rateLimit';
import { getClientIp } from '@/lib/request';
import { logError } from '@/lib/logger';

export type CreateOrderActionResult =
  | { ok: true; order: OrderPayload }
  | {
      ok: false;
      code: OrderErrorCode;
      message: string;
      fieldErrors?: Record<string, string>;
    };

export async function createOrder(input: unknown): Promise<CreateOrderActionResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit(`checkout:order:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return {
      ok: false,
      code: 'RATE_LIMITED',
      message: `Hiciste demasiados intentos seguidos. Esperá ${rate.retryAfterSeconds} segundos e intentá de nuevo.`,
    };
  }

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
    logError('checkout.createOrder', error);
    return {
      ok: false,
      code: 'PERSISTENCE_ERROR',
      message: 'No pudimos crear tu pedido. Intentá de nuevo en unos minutos.',
    };
  }
}
