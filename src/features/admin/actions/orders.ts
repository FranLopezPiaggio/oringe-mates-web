'use server';

import { revalidatePath } from 'next/cache';
import { getAdminUser } from '@/features/admin/auth/getAdminUser';
import { AdminError } from '@/features/admin/domain/errors';
import type { OrderStatus } from '@/features/admin/orders/domain/orderStatus';
import { createDrizzleOrderAdminRepository } from '@/features/admin/orders/services/drizzleOrderAdminRepository';
import { transitionOrder } from '@/features/admin/orders/services/transitionOrder';
import { logError } from '@/lib/logger';

export type OrderActionState = { ok: true } | { ok: false; message: string };

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
): Promise<OrderActionState> {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, message: 'No autorizado.' };

  try {
    const repo = createDrizzleOrderAdminRepository();
    await transitionOrder(orderId, nextStatus, repo);
    revalidatePath('/admin');
    revalidatePath('/admin/pedidos');
    revalidatePath(`/admin/pedidos/${orderId}`);
    return { ok: true };
  } catch (error) {
    if (error instanceof AdminError) return { ok: false, message: error.message };
    logError('admin.updateOrderStatus', error);
    return { ok: false, message: 'No pudimos actualizar el pedido. Intentá de nuevo.' };
  }
}
