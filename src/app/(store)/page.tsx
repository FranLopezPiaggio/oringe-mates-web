import HeroSlider from '@/features/home/components/HeroSlider';
import ValueProps from '@/features/home/components/ValueProps';
import BrandManifesto from '@/features/home/components/BrandManifesto';
import CategoryGrid from '@/features/home/components/CategoryGrid';
import FeaturedProducts from '@/features/home/components/FeaturedProducts';
import OurEssence from '@/features/home/components/OurEssence';
import BlogStories from '@/features/home/components/BlogStories';
import FavoriteProducts from '@/features/home/components/FavoriteProducts';
import TestimonialsSection from '@/features/home/components/TestimonialsSection';
import Newsletter from '@/features/home/components/Newsletter';
import {
  getStorefrontCategories,
  getStorefrontProducts,
} from '@/features/catalog/services/storefrontRepository';

export const dynamic = 'force-dynamic';

const HOME_CATEGORY_SLUGS = ['mates', 'bombillas', 'termos', 'accesorios'];

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontCategories(),
  ]);

  const mainCategories = HOME_CATEGORY_SLUGS.map((slug) =>
    categories.find((category) => category.slug === slug),
  ).filter((category): category is NonNullable<typeof category> => Boolean(category));
  const gridCategories = mainCategories.length > 0 ? mainCategories : categories.slice(0, 4);

  const comboOrTrending = products.filter(
    (product) => product.category === 'Combos' || product.isTrending,
  );
  const favorites = (comboOrTrending.length > 0 ? comboOrTrending : products).slice(0, 4);

  return (
    <main className="min-h-screen bg-bg-warm">
      <HeroSlider />
      <ValueProps />
      <BrandManifesto />
      <CategoryGrid categories={gridCategories} />
      <FeaturedProducts products={products} />
      <OurEssence />
      <BlogStories />
      <FavoriteProducts products={favorites} />
      <TestimonialsSection />
      <Newsletter />
    </main>
  );
}
