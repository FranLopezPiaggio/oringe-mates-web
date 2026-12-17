'use server';

import { revalidatePath } from 'next/cache';
import { getAdminUser } from '@/features/admin/auth/getAdminUser';
import {
  createAdminProduct,
  updateAdminProduct,
} from '@/features/admin/catalog/repository';
import type { ProductFormInput } from '@/features/admin/catalog/schemas';
import { AdminError } from '@/features/admin/domain/errors';
import { logError } from '@/lib/logger';

export type ProductActionState =
  | { ok: true; id: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export async function saveProductAction(
  input: ProductFormInput,
  id?: string,
): Promise<ProductActionState> {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, message: 'No autorizado.' };

  try {
    let savedId: string;
    if (id) {
      await updateAdminProduct(id, input);
      savedId = id;
    } else {
      savedId = await createAdminProduct(input);
    }
    revalidatePath('/admin/productos');
    revalidatePath('/');
    revalidatePath('/catalogo');
    return { ok: true, id: savedId };
  } catch (error) {
    if (error instanceof AdminError) {
      return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
    }
    logError('admin.saveProduct', error);
    return { ok: false, message: 'No pudimos guardar el producto. Intentá de nuevo.' };
  }
}
