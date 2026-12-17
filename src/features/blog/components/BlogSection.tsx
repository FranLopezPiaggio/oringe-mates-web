import Link from 'next/link';
import HorizontalBlogCard from './HorizontalBlogCard';
import { ArrowRight } from 'lucide-react';
import { ALL_POSTS } from '@/features/blog/data/blog';

export default function BlogSection() {
  const posts = ALL_POSTS.slice(0, 3);
  
  return (
    <section
      id="blog"
      className="w-full py-space-2xl bg-surface-container-low border-y border-outline-variant"
    >
      <div className="max-w-[1380px] mx-auto px-margin md:px-margin-desktop">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-space-xl gap-4">
          <div>
            <span className="font-label-uppercase text-secondary tracking-[0.2em] uppercase block mb-1">
              Compartir no solo mates, sino tambien lo que sabemos
            </span>
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-primary">
              Historias &amp; Datos
            </h2>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-1 font-label-uppercase text-primary hover:text-secondary transition-colors uppercase tracking-wider pb-1 border-b border-primary"
          >
            Ver todas las publicaciones
            <span className="material-symbols-outlined text-sm">
              <ArrowRight/>
            </span>
          </Link>
        </div>

        {/* Grid 3 Entradas de Blog */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {posts.map((post) => (
            <HorizontalBlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}