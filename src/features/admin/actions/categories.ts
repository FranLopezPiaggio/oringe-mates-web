'use server';

import { revalidatePath } from 'next/cache';
import { getAdminUser } from '@/features/admin/auth/getAdminUser';
import {
  deleteAdminCategory,
  saveAdminCategory,
} from '@/features/admin/catalog/repository';
import type { CategoryFormInput } from '@/features/admin/catalog/schemas';
import { AdminError } from '@/features/admin/domain/errors';
import { logError } from '@/lib/logger';

export type CategoryActionState =
  | { ok: true; id?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export async function saveCategoryAction(input: CategoryFormInput): Promise<CategoryActionState> {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, message: 'No autorizado.' };

  try {
    const id = await saveAdminCategory(input);
    revalidatePath('/admin/categorias');
    revalidatePath('/');
    revalidatePath('/catalogo');
    return { ok: true, id };
  } catch (error) {
    if (error instanceof AdminError) {
      return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
    }
    logError('admin.saveCategory', error);
    return { ok: false, message: 'No pudimos guardar la categoría. Intentá de nuevo.' };
  }
}

export async function deleteCategoryAction(id: string): Promise<CategoryActionState> {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, message: 'No autorizado.' };

  try {
    await deleteAdminCategory(id);
    revalidatePath('/admin/categorias');
    revalidatePath('/');
    revalidatePath('/catalogo');
    return { ok: true };
  } catch (error) {
    if (error instanceof AdminError) return { ok: false, message: error.message };
    logError('admin.deleteCategory', error);
    return { ok: false, message: 'No pudimos eliminar la categoría. Intentá de nuevo.' };
  }
}
