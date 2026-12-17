'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/features/cart/store/useCartStore';

export interface Product {
  id: string;
  badge: string;
  category: string;
  title: string;
  description: string;
  price: string;
  imageSrc: string;
  imageAlt: string;
  isNew?: boolean;
  isTrending?: boolean;
  numericPrice?: number;
  originalPrice?: string;
  slug?: string;
  stock?: number;
}

export default function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const isOutOfStock = product.stock !== undefined && product.stock <= 0;
  const productHref = product.slug ? `/producto/${product.slug}` : undefined;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const numericPrice =
      product.numericPrice ||
      Number(product.price.replace(/[^0-9]/g, '')) ||
      0;

    addItem({
      id: product.id,
      title: product.title,
      price: product.price,
      numericPrice,
      imageSrc: product.imageSrc,
    });
  };

  const image = (
    <>
      <Image alt={product.imageAlt} className="object-cover transition-transform duration-500 group-hover:scale-105" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" src={product.imageSrc} />
      {(isOutOfStock || product.isTrending || product.isNew || product.badge.startsWith('-')) && (
        <span className="absolute top-3 left-3 bg-brand-olive text-white px-2 py-0.5 font-sans text-[10px] uppercase tracking-wider z-10">
          {isOutOfStock
            ? 'Agotado'
            : product.isTrending
              ? 'Más vendido'
              : product.isNew
                ? 'Novedad'
                : product.badge}
        </span>
      )}
    </>
  );

  return (
    <article className="group flex flex-col bg-surface-card border border-border-warm transition-all duration-200 hover:border-brand-olive/40">
      {productHref ? (
        <Link href={productHref} className="relative block w-full aspect-[3/4] overflow-hidden bg-surface-card" aria-label={`Ver detalle de ${product.title}`}>
          {image}
        </Link>
      ) : (
        <div className="relative w-full aspect-[3/4] overflow-hidden bg-surface-card">{image}</div>
      )}

      <div className="p-5 flex flex-col flex-grow justify-between border-t border-border-warm bg-bg-warm">
        <div>
          <p className="font-label-uppercase text-on-surface-variant uppercase mb-1">
            {product.category}
          </p>
          <h3 className="font-title-editorial text-primary mb-1 group-hover:text-secondary transition-colors">
            {productHref ? (
              <Link href={productHref}>{product.title}</Link>
            ) : (
              product.title
            )}
          </h3>
          <p className="font-body-sm text-outline mb-3">{product.description}</p>
        </div>

        <div className="flex items-center justify-between gap-2 p-4 border-t border-border-warm/60">
          <span className="font-body-md font-semibold text-brand-brown">
            {product.price}
            {product.originalPrice && (
              <span className="ml-2 font-sans text-[13px] font-normal text-brand-brown/50 line-through">{product.originalPrice}</span>
            )}
          </span>
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            aria-label={isOutOfStock ? `${product.title} está agotado` : `Agregar ${product.title} al carrito`}
            className="w-10 h-10 shrink-0 rounded-full bg-brand-brown text-cream flex items-center justify-center hover:bg-brand-olive transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
