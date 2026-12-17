import Image from 'next/image';
import Link from 'next/link';

export interface Category {
  slug: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  href: string;
}

const DEFAULT_CATEGORIES: Category[] = [
  { slug: 'mates', title: 'Mates', imageSrc: '/mate.jpg', imageAlt: 'Mate de calabaza con virola labrada en primer plano', href: '/catalogo?cat=mates' },
  { slug: 'bombillas', title: 'Bombillas', imageSrc: '/mate-campo.jpg', imageAlt: 'Bombilla de alpaca pico de loro en detalle', href: '/catalogo?cat=bombillas' },
  { slug: 'termos', title: 'Termos', imageSrc: '/mate-montana.jpg', imageAlt: 'Termo clásico con manija en exteriores', href: '/catalogo?cat=termos' },
  { slug: 'accesorios', title: 'Accesorios', imageSrc: '/mate-campo1.jpg', imageAlt: 'Matera de cuero y yerbera artesanal', href: '/catalogo?cat=accesorios' },
];

export default function CategoryGrid({ categories = DEFAULT_CATEGORIES }: { categories?: Category[] }) {
  return (
    <section className="w-full bg-bg-warm">
      <div className="max-w-[1380px] mx-auto px-4 md:px-16 py-16 md:py-24">
        <div className="flex items-end justify-between mb-10 gap-4">
          <h2 className="font-serif text-[28px] md:text-[40px] leading-tight text-brand-brown">Todo para tu ritual matero</h2>
          <Link href="/catalogo" className="hidden sm:inline-flex shrink-0 font-sans text-xs font-semibold uppercase tracking-widest text-brand-brown border-b border-brand-brown pb-1 hover:text-brand-olive hover:border-brand-olive transition-colors">
            Ver todas las categorías →
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link key={cat.slug} href={cat.href} className="group relative block aspect-[3/4] overflow-hidden bg-surface-card">
              <Image src={cat.imageSrc} alt={cat.imageAlt} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4 pt-10">
                <p className="font-sans text-xs font-semibold uppercase tracking-widest text-white">{cat.title}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
