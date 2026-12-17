'use server';

import { z } from 'zod';
import { getDb } from '@/db';
import { newsletterSubscribers } from '@/db/schema';

const emailSchema = z.string().trim().email('Ingresá un email válido');

export type SubscribeResult = { ok: true } | { ok: false; message: string };

export async function subscribeNewsletter(input: { email: string }): Promise<SubscribeResult> {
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
  } catch {
    return { ok: false, message: 'No pudimos registrar tu suscripción. Intentá de nuevo en unos minutos.' };
  }
}
