import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface InfoPageProps {
  eyebrow: string;
  title: string;
  intro?: string;
  updatedAt?: string;
  children: React.ReactNode;
}

export default function InfoPage({ eyebrow, title, intro, updatedAt, children }: InfoPageProps) {
  return (
    <main className="bg-bg-warm">
      <div className="max-w-3xl mx-auto px-6 py-14 md:py-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-widest text-brand-brown/70 hover:text-brand-brown transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a la tienda
        </Link>

        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-2">
          {eyebrow}
        </p>
        <h1 className="font-serif text-3xl md:text-5xl leading-tight text-brand-brown mb-4">
          {title}
        </h1>
        {intro && <p className="font-sans text-[15px] leading-7 text-brand-brown/75 mb-8">{intro}</p>}
        {updatedAt && (
          <p className="font-sans text-xs text-brand-brown/50 mb-8">Última actualización: {updatedAt}</p>
        )}

        <div className="font-sans text-[15px] leading-7 text-brand-brown/80 space-y-4 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:leading-snug [&_h2]:text-brand-brown [&_h2]:mt-10 [&_h2]:mb-2 [&_h3]:font-sans [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:uppercase [&_h3]:tracking-wider [&_h3]:text-brand-brown [&_h3]:mt-6 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-1 [&_a]:text-brand-olive [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-brand-brown">
          {children}
        </div>
      </div>
    </main>
  );
}
