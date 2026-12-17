import { describe, it, expect } from 'vitest';
import { ALL_POSTS, resolveBlogSlug } from '../data/blog';
import { buildBlogPostMetadata } from '../metadata';

describe('blog data y metadatos', () => {
  it('contiene las cuatro temáticas: historia, curar, elegir y cuidados', () => {
    expect(ALL_POSTS).toHaveLength(4);
    const titles = ALL_POSTS.map((post) => `${post.title} ${post.category}`.toLowerCase()).join(' | ');
    expect(titles).toContain('origen del mate');
    expect(titles).toContain('curar');
    expect(titles).toContain('elegir');
    expect(titles).toContain('cuidados');
  });

  it('resuelve el slug como-curar-un-mate y redirige el slug anterior', () => {
    const direct = resolveBlogSlug('como-curar-un-mate');
    expect(direct?.post.slug).toBe('como-curar-un-mate');
    expect(direct?.redirectTo).toBeUndefined();

    const alias = resolveBlogSlug('como-curar-tu-mate-nuevo');
    expect(alias?.post.slug).toBe('como-curar-un-mate');
    expect(alias?.redirectTo).toBe('/blog/como-curar-un-mate');

    expect(resolveBlogSlug('no-existe')).toBeNull();
  });

  it('genera Open Graph dinámico con imagen absoluta y URL canónica', () => {
    const post = ALL_POSTS.find((item) => item.slug === 'como-curar-un-mate')!;
    const metadata = buildBlogPostMetadata(post, 'https://origenmates.com.ar/');

    expect(metadata.title).toBe(`${post.title} • Origen Mates`);
    expect(metadata.description).toBe(post.excerpt);
    expect(metadata.alternates?.canonical).toBe('https://origenmates.com.ar/blog/como-curar-un-mate');
    expect(metadata.openGraph).toMatchObject({
      title: post.title,
      description: post.excerpt,
      url: 'https://origenmates.com.ar/blog/como-curar-un-mate',
      type: 'article',
    });
    expect(metadata.openGraph && 'images' in metadata.openGraph && metadata.openGraph.images).toEqual([
      { url: `https://origenmates.com.ar${post.imageSrc}`, alt: post.imageAlt },
    ]);
  });
});
