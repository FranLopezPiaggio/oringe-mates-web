import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createDrizzleExpireReservationsRepository } from '@/features/checkout/services/drizzleExpireReservationsRepository';
import { expireReservations } from '@/features/checkout/services/expireReservations';
import { logError } from '@/lib/logger';

export const dynamic = 'force-dynamic';

function isAuthorized(headerValue: string | null, secret: string): boolean {
  if (!headerValue) return false;
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(headerValue);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function handle(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ ok: false, error: 'CRON_SECRET no configurado.' }, { status: 503 });
  }
  if (!isAuthorized(request.headers.get('authorization'), secret)) {
    return NextResponse.json({ ok: false, error: 'No autorizado.' }, { status: 401 });
  }

  try {
    const result = await expireReservations(createDrizzleExpireReservationsRepository());
    return NextResponse.json({ ok: true, expired: result.expired, orderIds: result.orderIds });
  } catch (error) {
    logError('cron.expireReservations', error);
    return NextResponse.json(
      { ok: false, error: 'No pudimos expirar las reservas vencidas.' },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
