'use server';

import { z } from 'zod';
import { getDb } from '@/db';
import { newsletterSubscribers } from '@/db/schema';
import { checkRateLimit } from '@/lib/rateLimit';
import { getClientIp } from '@/lib/request';
import { logError } from '@/lib/logger';

const emailSchema = z.string().trim().email('Ingresá un email válido');

export type SubscribeResult = { ok: true } | { ok: false; message: string };

export async function subscribeNewsletter(input: { email: string }): Promise<SubscribeResult> {
  const ip = await getClientIp();
  const rate = checkRateLimit(`newsletter:${ip}`, 5, 60_000);
  if (!rate.allowed) {
    return {
      ok: false,
      message: `Demasiados intentos seguidos. Esperá ${rate.retryAfterSeconds} segundos.`,
    };
  }

  const parsed = emailSchema.safeParse(input?.email);
  if (!parsed.success) {
    return { ok: false, message: 'Ingresá un email válido.' };
  }

  try {
    const db = getDb();
    await db
      .insert(newsletterSubscribers)
      .values({ email: parsed.data.toLowerCase() })
      .onConflictDoNothing();
    return { ok: true };
  } catch (error) {
    logError('home.subscribeNewsletter', error);
    return { ok: false, message: 'No pudimos registrar tu suscripción. Intentá de nuevo en unos minutos.' };
  }
}
