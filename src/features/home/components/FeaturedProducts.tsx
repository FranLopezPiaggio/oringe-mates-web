'use client';

import { useState } from 'react';
import ProductCard, { Product } from '@/features/catalog/components/ProductCard';
import Link from 'next/link';

type FilterType = 'all' | 'new' | 'trending';

const FILTER_TABS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'TODOS' },
  { id: 'new', label: 'NOVEDADES' },
  { id: 'trending', label: 'MÁS VENDIDOS' },
];

const FEATURED_MATE_PRODUCTS: Product[] = [
  {
    id: 'feat-imperial-cuero',
    badge: 'Más vendido',
    category: 'Mates',
    title: 'Mate Imperial Cuero',
    description: 'Calabaza forrada en cuero con virola de alpaca.',
    price: '$35.000',
    numericPrice: 35000,
    imageSrc: '/mate.jpg',
    imageAlt: 'Mate imperial de cuero con virola labrada',
    isTrending: true,
  },
  {
    id: 'feat-torpedo-negro',
    badge: 'Novedad',
    category: 'Mates',
    title: 'Mate Torpedo Negro',
    description: 'Madera torneada con acabado mate profundo.',
    price: '$38.000',
    numericPrice: 38000,
    imageSrc: '/mate-campo.jpg',
    imageAlt: 'Mate torpedo negro de madera',
    isNew: true,
  },
  {
    id: 'feat-pico-loro',
    badge: '',
    category: 'Bombillas',
    title: 'Bombilla Pico de Loro',
    description: 'Alpaca con filtro desmontable tipo cuchara.',
    price: '$18.000',
    numericPrice: 18000,
    imageSrc: '/mate-campo1.jpg',
    imageAlt: 'Bombilla pico de loro de alpaca',
  },
  {
    id: 'feat-termo-1l',
    badge: '',
    category: 'Termos',
    title: 'Termo Clásico 1L',
    description: 'Acero térmico con tapón cebador de precisión.',
    price: '$72.000',
    numericPrice: 72000,
    imageSrc: '/mate-montana.jpg',
    imageAlt: 'Termo clásico de un litro con manija',
  },
  {
    id: 'feat-set-completo',
    badge: 'Novedad',
    category: 'Combos',
    title: 'Set Matero Completo',
    description: 'Mate, bombilla, termo y matera en un solo set.',
    price: '$110.000',
    numericPrice: 110000,
    imageSrc: '/mate.jpg',
    imageAlt: 'Set matero completo con mate y accesorios',
    isNew: true,
  },
];

export default function FeaturedProducts({ products = FEATURED_MATE_PRODUCTS }: { products?: Product[] }) {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const filteredProducts = products.filter((product) => {
    if (activeFilter === 'new') return product.isNew;
    if (activeFilter === 'trending') return product.isTrending;
    return true;
  });

  return (
    <section id="productos" className="w-full bg-bg-warm">
      <div className="max-w-[1380px] mx-auto px-4 md:px-16 py-16 md:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <h2 className="font-serif text-[28px] md:text-[40px] leading-tight text-brand-brown max-w-xl">Piezas que acompañan tus mejores momentos</h2>
          <div className="flex items-center gap-6">
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`pb-1 font-sans text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer border-b-2 ${isActive ? 'text-brand-brown border-brand-brown' : 'text-brand-brown/50 border-transparent hover:text-brand-brown'}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        <div className="flex justify-center mt-10">
          <Link href="/catalogo" className="px-8 py-3 border border-brand-brown text-brand-brown font-sans text-xs font-semibold uppercase tracking-widest hover:bg-brand-brown hover:text-cream transition-colors">
            Ver todo
          </Link>
        </div>
        {filteredProducts.length === 0 && (
          <div className="text-center py-12 text-brand-brown/60 font-sans text-[15px]">No hay productos disponibles en esta categoría por el momento.</div>
        )}
      </div>
    </section>
  );
}
