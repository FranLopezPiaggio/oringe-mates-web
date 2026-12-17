import type { Metadata } from 'next';
import type { FullBlogPost } from './data/blog';
import { getSiteUrl } from '@/lib/site';

export function buildBlogPostMetadata(
  post: FullBlogPost,
  siteUrl: string = getSiteUrl(),
): Metadata {
  const base = siteUrl.replace(/\/+$/, '');
  const url = `${base}/blog/${post.slug}`;
  const imageUrl = post.imageSrc.startsWith('http') ? post.imageSrc : `${base}${post.imageSrc}`;

  return {
    title: `${post.title} • Origen Mates`,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      siteName: 'Origen Mates',
      locale: 'es_AR',
      type: 'article',
      publishedTime: post.date,
      images: [{ url: imageUrl, alt: post.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [imageUrl],
    },
  };
}
