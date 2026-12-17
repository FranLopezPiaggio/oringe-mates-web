'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export interface Slide {
  imageSrc: string;
  imageAlt: string;
  overline: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}

const DEFAULT_SLIDES: Slide[] = [
  {
    imageSrc: '/mate-campo.jpg',
    imageAlt: 'Mate en el campo al atardecer',
    overline: 'Tradición • Momentos únicos',
    title: 'Tradición que se comparte',
    subtitle: 'Mates, bombillas y accesorios pensados para tu pausa diaria.',
    ctaLabel: 'Explorar productos →',
    ctaHref: '/catalogo',
  },
  {
    imageSrc: '/mate-montana.jpg',
    imageAlt: 'Mate en la montaña',
    overline: 'Hecho a mano • Litoral',
    title: 'El compañero de cada día',
    subtitle: 'Materia noble y huella irrepetible de lo hecho a mano.',
    ctaLabel: 'Explorar productos →',
    ctaHref: '/catalogo',
  },
];

export default function HeroSlider({ slides = DEFAULT_SLIDES }: { slides?: Slide[] }) {
  const [active, setActive] = useState(0);
  const slide = slides[active];

  return (
    <section className="relative w-full min-h-[600px] lg:h-[85vh] overflow-hidden bg-brand-brown">
      <Image key={slide.imageSrc} src={slide.imageSrc} alt={slide.imageAlt} fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 md:px-16 h-full min-h-[600px] lg:h-[85vh] flex flex-col justify-center">
        <p className="font-sans text-xs uppercase tracking-widest text-cream/80 mb-4">{slide.overline}</p>
        <h1 className="font-serif text-4xl md:text-6xl leading-tight text-white max-w-2xl">{slide.title}</h1>
        <p className="font-sans text-base md:text-lg text-white/85 max-w-xl mt-4">{slide.subtitle}</p>
        <div className="mt-8">
          <Link href={slide.ctaHref} className="inline-flex items-center justify-center px-8 py-4 border border-white/60 text-white font-sans text-xs font-semibold uppercase tracking-widest hover:bg-white hover:text-brand-brown transition-colors duration-200">
            {slide.ctaLabel}
          </Link>
        </div>
        <div className="absolute bottom-8 left-4 md:left-16 flex items-center gap-3">
          {slides.map((s, i) => (
            <button key={s.imageSrc} aria-label={`Slide ${i + 1}`} onClick={() => setActive(i)} className={`h-[2px] transition-all duration-300 cursor-pointer ${i === active ? 'w-8 bg-white' : 'w-4 bg-white/40 hover:bg-white/70'}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
