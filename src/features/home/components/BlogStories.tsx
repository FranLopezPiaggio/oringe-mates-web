import Link from 'next/link';
import HorizontalBlogCard from '@/features/blog/components/HorizontalBlogCard';
import { ALL_POSTS } from '@/features/blog/data/blog';
import { ArrowRight } from 'lucide-react';

export default function BlogStories() {
  const posts = ALL_POSTS.slice(0, 3);

  return (
    <section id="blog" className="w-full bg-bg-warm">
      <div className="max-w-[1380px] mx-auto px-4 md:px-16 py-16 md:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-2">Compartir lo que sabemos</p>
            <h2 className="font-serif text-[28px] md:text-[40px] leading-tight text-brand-brown">Historias &amp; Datos</h2>
          </div>
          <Link href="/blog" className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-brand-brown hover:text-brand-olive transition-colors uppercase tracking-widest pb-1 border-b border-brand-brown">
            Ver todas las publicaciones <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <HorizontalBlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
