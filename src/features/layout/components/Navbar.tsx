import Link from 'next/link';
import { ChevronDown, User } from 'lucide-react';
import HeaderSearch from '@/features/layout/components/HeaderSearch';
import CartTrigger from '@/features/cart/components/CartTrigger';

// Server Component
export default function Navbar() {
  return (
    <header className="w-full bg-bg-warm border-b border-border-warm sticky top-0 z-40">
      {/* FILA 1: Logotipo Central Soberbio */}
      <div className="max-w-[1380px] mx-auto px-margin md:px-margin-desktop pt-6 pb-4 flex flex-col items-center justify-center border-b border-border-warm/60">
        <Link className="group text-center" href="/">
          <span className="font-serif text-[28px] md:text-[40px] text-brand-brown tracking-wide font-medium uppercase block transition-opacity duration-200 group-hover:opacity-85">
            Origen Mates
          </span>
          {/* <span className="font-label-uppercase text-on-surface-variant tracking-[0.25em] uppercase block mt-1">
            COMPARTIR
          </span> */}
        </Link>
      </div>

      {/* FILA 2: Búsqueda, Menú Central & Acciones Rápidas */}
      <div className="max-w-[1380px] mx-auto px-margin md:px-margin-desktop h-14 flex items-center justify-between gap-4">
        {/* Izquierda: Búsqueda minimalista */}
        <div className="w-1/4 flex items-center">
          <HeaderSearch />
        </div>

        {/* Centro: Navegación Principal */}
        <nav className="hidden md:flex items-center justify-center gap-8">
          <div className="relative group">
            <Link className="flex items-center gap-1 font-sans text-xs font-semibold text-brand-brown/70 hover:text-brand-brown transition-colors duration-150 uppercase tracking-widest py-2" href="/catalogo">
              Categorías
              <ChevronDown className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180" />
            </Link>
            {/* Dropdown Sutil */}
            <div className="absolute top-full left-0 hidden group-hover:flex flex-col bg-bg-warm border border-border-warm py-3 px-5 shadow-sm min-w-[180px] z-50">
              <Link
                className="py-1.5 font-body-sm text-brand-brown/70 hover:text-brand-brown transition-colors"
                href="/catalogo?cat=mates"
              >
                Mates
              </Link>
              <Link
                className="py-1.5 font-body-sm text-brand-brown/70 hover:text-brand-brown transition-colors"
                href="/catalogo?cat=bombillas"
              >
                Bombillas &amp; Accesorios
              </Link>
              <Link
                className="py-1.5 font-body-sm text-brand-brown/70 hover:text-brand-brown transition-colors"
                href="/catalogo?cat=termos"
              >
                Termos
              </Link>
              <Link
                className="py-1.5 font-body-sm text-brand-brown/70 hover:text-brand-brown transition-colors"
                href="/catalogo?cat=accesorios"
              >
                Bolsos, Materas &amp; Transporte
              </Link>
              <Link
                className="py-1.5 font-body-sm text-brand-brown/70 hover:text-brand-brown transition-colors"
                href="/catalogo?cat=combos"
              >
                Yerbas, Botanicos &amp; Blends
              </Link>
            </div>
          </div>
          <Link
            className="text-brand-brown/70 hover:text-brand-brown transition-colors duration-150 font-sans text-xs font-semibold tracking-widest uppercase"
            href="/blog"
          >
            Blog
          </Link>
          <Link
            className="text-brand-brown/70 hover:text-brand-brown transition-colors duration-150 font-sans text-xs font-semibold tracking-widest uppercase"
            href="/#manifiesto"
          >
            Nosotros
          </Link>
          <Link
            className="text-brand-brown/70 hover:text-brand-brown transition-colors duration-150 font-sans text-xs font-semibold tracking-widest uppercase"
            href="/#footer"
          >
            Contacto
          </Link>
        </nav>

        {/* Derecha: Acciones Rápidas (Favoritos & Carrito) */}
        <div className="w-1/4 flex items-center justify-end gap-5">
          <Link aria-label="Cuenta" href="#" className="text-brand-brown/70 hover:text-brand-brown transition-colors">
            <User className="w-5 h-5" />
          </Link>
          <CartTrigger />
        </div>
      </div>
    </header>
  );
}