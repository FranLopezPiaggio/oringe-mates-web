'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getCloudinaryUploadSignature } from '@/features/admin/actions/uploadSignature';
import { saveProductAction } from '@/features/admin/actions/products';
import type { AdminProduct } from '@/features/admin/catalog/repository';
import { ArrowLeft } from 'lucide-react';

interface CategoryOption {
  id: string;
  name: string;
}

interface ProductFormProps {
  categories: CategoryOption[];
  product?: AdminProduct;
}

const inputClass =
  'w-full px-3 py-2 bg-bg-warm border border-border-warm text-sm text-brand-brown focus:border-brand-olive focus:outline-none';
const labelClass = 'block font-sans text-[11px] uppercase tracking-wider text-brand-brown/70 mb-1.5';

export default function ProductForm({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    title: product?.title ?? '',
    slug: product?.slug ?? '',
    categoryId: product?.categoryId ?? '',
    description: product?.description ?? '',
    price: product ? String(product.price) : '',
    originalPrice: product?.originalPrice != null ? String(product.originalPrice) : '',
    badge: product?.badge ?? '',
    stock: product ? String(product.stock) : '0',
    sku: product?.sku ?? '',
    isNew: product?.isNew ?? false,
    isTrending: product?.isTrending ?? false,
    isActive: product?.isActive ?? true,
    imageUrl: product?.imageUrl ?? '',
    imagePublicId: product?.imagePublicId ?? '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleUpload = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setUploadMessage('Elegí una imagen primero.');
      return;
    }
    setIsUploading(true);
    setUploadMessage(null);

    try {
      const signature = await getCloudinaryUploadSignature('origen-mates/products');
      if (!signature.ok) {
        setUploadMessage(signature.message);
        setIsUploading(false);
        return;
      }

      const body = new FormData();
      body.append('file', file);
      body.append('api_key', signature.apiKey);
      body.append('timestamp', String(signature.timestamp));
      body.append('signature', signature.signature);
      body.append('folder', signature.folder);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
        { method: 'POST', body },
      );
      const data = (await response.json()) as {
        secure_url?: string;
        public_id?: string;
        error?: { message?: string };
      };
      if (!response.ok || !data.secure_url) {
        setUploadMessage(data.error?.message ?? 'No pudimos subir la imagen.');
        setIsUploading(false);
        return;
      }

      update('imageUrl', data.secure_url);
      update('imagePublicId', data.public_id ?? '');
      setUploadMessage('Imagen subida correctamente.');
    } catch {
      setUploadMessage('No pudimos subir la imagen. Intentá de nuevo.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;
    setError(null);
    setFieldErrors({});
    setIsSaving(true);

    const result = await saveProductAction(
      {
        id: product?.id,
        title: form.title,
        slug: form.slug,
        categoryId: form.categoryId || null,
        description: form.description,
        price: Number(form.price),
        originalPrice: form.originalPrice === '' ? null : Number(form.originalPrice),
        badge: form.badge || null,
        isNew: form.isNew,
        isTrending: form.isTrending,
        isActive: form.isActive,
        imageUrl: form.imageUrl,
        imagePublicId: form.imagePublicId || null,
        stock: Number(form.stock),
        sku: form.sku,
      },
      product?.id,
    );

    if (!result.ok) {
      setError(result.message);
      if (result.fieldErrors) setFieldErrors(result.fieldErrors);
      setIsSaving(false);
      return;
    }

    router.push('/admin/productos');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Link
        href="/admin/productos"
        className="inline-flex items-center gap-2 font-sans text-xs uppercase tracking-wider text-brand-brown/70 hover:text-brand-brown"
      >
        <ArrowLeft className="w-4 h-4" /> Volver a productos
      </Link>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="font-serif text-3xl text-brand-brown">
          {product ? 'Editar producto' : 'Nuevo producto'}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-4 bg-surface-card border border-border-warm p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="title" className={labelClass}>Título *</label>
              <input id="title" type="text" value={form.title} onChange={(e) => update('title', e.target.value)} className={inputClass} />
              {fieldErrors.title && <p className="text-xs text-error mt-1">{fieldErrors.title}</p>}
            </div>
            <div>
              <label htmlFor="slug" className={labelClass}>Slug (opcional)</label>
              <input id="slug" type="text" value={form.slug} onChange={(e) => update('slug', e.target.value)} placeholder="se genera desde el título" className={inputClass} />
              {fieldErrors.slug && <p className="text-xs text-error mt-1">{fieldErrors.slug}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="description" className={labelClass}>Descripción</label>
            <textarea id="description" rows={3} value={form.description} onChange={(e) => update('description', e.target.value)} className={inputClass} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div>
              <label htmlFor="categoryId" className={labelClass}>Categoría</label>
              <select id="categoryId" value={form.categoryId} onChange={(e) => update('categoryId', e.target.value)} className={inputClass}>
                <option value="">Sin categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="price" className={labelClass}>Precio (ARS) *</label>
              <input id="price" type="number" min="0" step="1" value={form.price} onChange={(e) => update('price', e.target.value)} className={inputClass} />
              {fieldErrors.price && <p className="text-xs text-error mt-1">{fieldErrors.price}</p>}
            </div>
            <div>
              <label htmlFor="originalPrice" className={labelClass}>Precio original (tachado)</label>
              <input id="originalPrice" type="number" min="0" step="1" value={form.originalPrice} onChange={(e) => update('originalPrice', e.target.value)} placeholder="Opcional" className={inputClass} />
              {fieldErrors.originalPrice && <p className="text-xs text-error mt-1">{fieldErrors.originalPrice}</p>}
            </div>
            <div>
              <label htmlFor="badge" className={labelClass}>Badge</label>
              <input id="badge" type="text" value={form.badge} onChange={(e) => update('badge', e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="stock" className={labelClass}>Stock físico *</label>
              <input id="stock" type="number" min="0" step="1" value={form.stock} onChange={(e) => update('stock', e.target.value)} className={inputClass} />
              {fieldErrors.stock && <p className="text-xs text-error mt-1">{fieldErrors.stock}</p>}
            </div>
            <div>
              <label htmlFor="sku" className={labelClass}>SKU</label>
              <input id="sku" type="text" value={form.sku} onChange={(e) => update('sku', e.target.value)} placeholder="Se genera automáticamente" className={inputClass} />
              {fieldErrors.sku && <p className="text-xs text-error mt-1">{fieldErrors.sku}</p>}
            </div>
          </div>

          <fieldset className="flex flex-wrap gap-6 pt-2">
            <legend className="sr-only">Visibilidad</legend>
            {(
              [
                ['isNew', 'Novedad'],
                ['isTrending', 'Más vendido'],
                ['isActive', 'Activo (visible en la tienda)'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 font-sans text-sm text-brand-brown cursor-pointer">
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => update(key, e.target.checked)}
                  className="accent-brand-olive"
                />
                {label}
              </label>
            ))}
          </fieldset>
        </div>

        <aside className="space-y-4 bg-surface-card border border-border-warm p-6">
          <h2 className="font-serif text-xl text-brand-brown">Imagen</h2>

          {form.imageUrl && (
            <div className="relative aspect-[3/4] w-full bg-bg-warm border border-border-warm overflow-hidden">
              <Image src={form.imageUrl} alt="Vista previa" fill unoptimized sizes="320px" className="object-cover" />
            </div>
          )}

          <div>
            <label htmlFor="imageUrl" className={labelClass}>URL de imagen</label>
            <input
              id="imageUrl"
              type="text"
              value={form.imageUrl}
              onChange={(e) => update('imageUrl', e.target.value)}
              placeholder="https://... o /mate.jpg"
              className={inputClass}
            />
            {fieldErrors.imageUrl && <p className="text-xs text-error mt-1">{fieldErrors.imageUrl}</p>}
          </div>

          <div className="border-t border-border-warm pt-4 space-y-2">
            <label htmlFor="imageFile" className={labelClass}>Subir nueva imagen a Cloudinary</label>
            <input ref={fileInputRef} id="imageFile" type="file" accept="image/*" className="block w-full font-sans text-xs text-brand-brown/70" />
            <button
              type="button"
              onClick={handleUpload}
              disabled={isUploading}
              className="w-full py-2.5 border border-brand-brown text-brand-brown font-sans text-xs font-semibold uppercase tracking-wider hover:bg-brand-brown hover:text-cream transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isUploading ? 'Subiendo...' : 'Subir imagen'}
            </button>
            {uploadMessage && <p className="font-sans text-xs text-brand-brown/70">{uploadMessage}</p>}
          </div>
        </aside>
      </div>

      {error && (
        <p role="alert" className="font-sans text-sm text-error bg-error-container/60 border border-error/30 px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="px-8 py-3 bg-brand-brown text-cream font-sans text-xs font-semibold uppercase tracking-widest hover:bg-brand-olive transition-colors disabled:opacity-50 cursor-pointer"
        >
          {isSaving ? 'Guardando...' : 'Guardar producto'}
        </button>
        <Link href="/admin/productos" className="font-sans text-sm text-brand-brown/70 hover:text-brand-brown">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
