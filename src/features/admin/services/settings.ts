import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { appSettings } from '@/db/schema';

export const LOW_STOCK_THRESHOLD_KEY = 'low_stock_threshold';
export const DEFAULT_LOW_STOCK_THRESHOLD = 3;
export const MAX_LOW_STOCK_THRESHOLD = 9999;

export function getLowStockThreshold(): number {
  const raw = process.env.LOW_STOCK_THRESHOLD;
  if (raw === undefined) return DEFAULT_LOW_STOCK_THRESHOLD;
  return parseLowStockThreshold(raw, DEFAULT_LOW_STOCK_THRESHOLD);
}

export function parseLowStockThreshold(
  raw: string | null | undefined,
  fallback: number = DEFAULT_LOW_STOCK_THRESHOLD,
): number {
  if (raw === null || raw === undefined || raw.trim() === '') return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) return fallback;
  return Math.floor(value);
}

export async function getLowStockThresholdFromDb(
  fallback: number = getLowStockThreshold(),
): Promise<number> {
  try {
    const db = getDb();
    const [row] = await db
      .select({ value: appSettings.value })
      .from(appSettings)
      .where(eq(appSettings.key, LOW_STOCK_THRESHOLD_KEY))
      .limit(1);
    return parseLowStockThreshold(row?.value, fallback);
  } catch {
    return fallback;
  }
}

export async function setLowStockThreshold(value: number): Promise<number> {
  if (!Number.isInteger(value) || value < 0 || value > MAX_LOW_STOCK_THRESHOLD) {
    throw new Error('Umbral inválido');
  }
  const db = getDb();
  await db
    .insert(appSettings)
    .values({ key: LOW_STOCK_THRESHOLD_KEY, value: String(value) })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { value: String(value), updatedAt: new Date() },
    });
  return value;
}
