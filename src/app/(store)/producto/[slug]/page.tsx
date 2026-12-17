import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getStorefrontProductBySlug } from '@/features/catalog/services/storefrontRepository';
import ProductDetailActions from '@/features/catalog/components/ProductDetailActions';
import { formatAR } from '@/features/checkout/domain/totals';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);
  if (!product) return { title: 'Producto no encontrado • Origen Mates' };
  return {
    title: `${product.title} • Origen Mates`,
    description: product.description || undefined,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);
  if (!product) notFound();

  return (
    <main className="w-full max-w-[1380px] mx-auto px-margin md:px-margin-desktop py-space-xl mb-20">
      <Link
        href="/catalogo"
        className="inline-flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-widest text-brand-brown/70 hover:text-brand-brown transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Volver al catálogo
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        <div className="relative aspect-[3/4] w-full bg-surface-card border border-border-warm overflow-hidden">
          <Image
            src={product.imageSrc}
            alt={product.imageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {product.stock <= 0 && (
            <span className="absolute top-4 left-4 bg-brand-olive text-white px-3 py-1 font-sans text-[11px] uppercase tracking-wider">
              Stock a confirmar
            </span>
          )}
        </div>

        <div className="space-y-5">
          <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive">
            {product.category}
          </p>
          <h1 className="font-serif text-3xl md:text-5xl leading-tight text-brand-brown">
            {product.title}
          </h1>
          <p className="font-serif text-2xl md:text-3xl text-brand-brown">
            ${formatAR(product.numericPrice)}
          </p>
          {product.description && (
            <p className="font-sans text-[15px] leading-7 text-brand-brown/75 max-w-xl">
              {product.description}
            </p>
          )}

          <p className="font-sans text-sm text-brand-brown/70">
            {product.stock > 0
              ? `Disponible${product.stock <= 3 ? ` (últimas ${product.stock} unidades)` : ''}: ${product.stock}`
              : 'Sin stock disponible por el momento: podés finalizar tu pedido y confirmamos la disponibilidad manualmente en taller.'}
          </p>

          <ProductDetailActions
            product={{
              id: product.id,
              title: product.title,
              price: product.price,
              numericPrice: product.numericPrice,
              imageSrc: product.imageSrc,
              stock: product.stock,
            }}
          />

          <ul className="border-t border-border-warm pt-5 space-y-2 font-sans text-sm text-brand-brown/70">
            <li>• 15% OFF adicional abonando por transferencia bancaria.</li>
            <li>• Envío gratis en compras desde ${formatAR(80000)}.</li>
            <li>• Retiro sin cargo en nuestro local de Posadas.</li>
            <li>• El pedido se confirma por WhatsApp con atención personalizada.</li>
          </ul>

          {product.badge && product.badge !== 'Novedad' && (
            <p className="font-sans text-xs uppercase tracking-wider text-brand-brown/50">
              {product.badge}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
