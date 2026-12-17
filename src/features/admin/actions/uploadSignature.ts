'use server';

import { getAdminUser } from '@/features/admin/auth/getAdminUser';
import { signCloudinaryParams } from '@/lib/cloudinary/sign';

export type UploadSignatureResult =
  | {
      ok: true;
      cloudName: string;
      apiKey: string;
      timestamp: number;
      folder: string;
      signature: string;
    }
  | { ok: false; message: string };

export async function getCloudinaryUploadSignature(
  folder = 'origen-mates/products',
): Promise<UploadSignatureResult> {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, message: 'No autorizado.' };

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return {
      ok: false,
      message: 'Cloudinary no configurado. Podés pegar una URL de imagen manualmente.',
    };
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const safeFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, '') || 'origen-mates/products';
  const signature = signCloudinaryParams({ folder: safeFolder, timestamp }, apiSecret);

  return {
    ok: true,
    cloudName,
    apiKey,
    timestamp,
    folder: safeFolder,
    signature,
  };
}
