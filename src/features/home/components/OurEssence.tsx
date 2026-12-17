import Image from 'next/image';
import Link from 'next/link';

export default function OurEssence() {
  return (
    <section id="manifiesto" className="w-full grid grid-cols-1 lg:grid-cols-2">
      <div className="bg-brand-brown text-cream px-6 md:px-16 py-16 md:py-24 flex flex-col justify-center">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-cream/70 mb-4">Nuestra esencia</p>
        <h2 className="font-serif text-[28px] md:text-[40px] leading-tight mb-6">Creemos en la pausa y en la materia noble</h2>
        <p className="font-sans text-[15px] leading-7 text-cream/80 max-w-lg mb-4">
          Origen Mates nació entre la tierra colorada y el rumor del taller, rescatando técnicas tradicionales de maderas nativas, calabazas cuidadas y el trabajo artesanal del cuero y el metal.
        </p>
        <p className="font-sans text-[15px] leading-7 text-cream/80 max-w-lg mb-8">
          Cada pieza celebra la imperfección orgánica y busca ser un puente entre la naturaleza del Litoral y tus momentos cotidianos.
        </p>
        <div>
          <Link href="#manifiesto" className="inline-flex items-center justify-center px-8 py-4 border border-cream/60 text-cream font-sans text-xs font-semibold uppercase tracking-widest hover:bg-cream hover:text-brand-brown transition-colors duration-200">
            Conocé nuestra historia →
          </Link>
        </div>
      </div>
      <div className="relative min-h-[320px] lg:min-h-full">
        <Image src="/mate-campo.jpg" alt="Mate al atardecer en tonos tierra entre madera y piedras" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
      </div>
    </section>
  );
}
