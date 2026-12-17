'use server';

import { revalidatePath } from 'next/cache';
import { getAdminUser } from '@/features/admin/auth/getAdminUser';
import {
  MAX_LOW_STOCK_THRESHOLD,
  setLowStockThreshold,
} from '@/features/admin/services/settings';
import { logError } from '@/lib/logger';

export type SettingsActionState =
  | { ok: true; threshold: number }
  | { ok: false; message: string };

export async function updateLowStockThresholdAction(value: unknown): Promise<SettingsActionState> {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, message: 'No autorizado.' };

  const threshold = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (
    typeof threshold !== 'number' ||
    !Number.isInteger(threshold) ||
    threshold < 0 ||
    threshold > MAX_LOW_STOCK_THRESHOLD
  ) {
    return { ok: false, message: `Ingresá un número entero entre 0 y ${MAX_LOW_STOCK_THRESHOLD}.` };
  }

  try {
    const saved = await setLowStockThreshold(threshold);
    revalidatePath('/admin');
    revalidatePath('/admin/configuracion');
    return { ok: true, threshold: saved };
  } catch (error) {
    logError('admin.updateLowStockThreshold', error);
    return { ok: false, message: 'No pudimos guardar la configuración. Intentá de nuevo.' };
  }
}
