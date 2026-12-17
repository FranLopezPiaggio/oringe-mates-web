import ProductCard, { Product } from '@/features/catalog/components/ProductCard';

const COMBO_PRODUCTS: Product[] = [
  {
    id: 'fav-combo-todoterreno',
    badge: '-15%',
    category: 'Combos',
    title: 'Combo Todo Terreno',
    description: 'Mate, bombilla y bolso matero para llevar a todos lados.',
    price: '$93.500',
    originalPrice: '$110.000',
    numericPrice: 93500,
    imageSrc: '/mate.jpg',
    imageAlt: 'Combo todo terreno con mate y accesorios',
    isTrending: true,
  },
  {
    id: 'fav-matera-premium',
    badge: '',
    category: 'Accesorios',
    title: 'Matera de Cuero Premium',
    description: 'Cuero legítimo con interior térmico impermeable.',
    price: '$62.000',
    numericPrice: 62000,
    imageSrc: '/mate-campo1.jpg',
    imageAlt: 'Matera de cuero premium artesanal',
  },
  {
    id: 'fav-yerbera-azucarera',
    badge: '',
    category: 'Accesorios',
    title: 'Yerbera y Azucarera Artesanal',
    description: 'Set hermético con pico vertedor de cuero.',
    price: '$28.900',
    numericPrice: 28900,
    imageSrc: '/mate-campo.jpg',
    imageAlt: 'Yerbera y azucarera artesanal de cuero',
  },
  {
    id: 'fav-set-bombillas',
    badge: 'Novedad',
    category: 'Bombillas',
    title: 'Set de Bombillas Bañadas en Alpaca',
    description: 'Tres piezas con cincelado artesanal.',
    price: '$42.000',
    numericPrice: 42000,
    imageSrc: '/mate-montana.jpg',
    imageAlt: 'Set de bombillas bañadas en alpaca',
    isNew: true,
  },
];

export default function FavoriteProducts({ products = COMBO_PRODUCTS }: { products?: Product[] }) {
  return (
    <section className="w-full bg-bg-warm">
      <div className="max-w-[1380px] mx-auto px-4 md:px-16 py-16 md:py-24">
        <div className="mb-10 max-w-2xl">
          <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-2">Combos y sugeridos</p>
          <h2 className="font-serif text-[28px] md:text-[40px] leading-tight text-brand-brown">Favoritos para completar tu ritual</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
