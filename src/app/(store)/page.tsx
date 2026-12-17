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

export default function HomePage() {
  return (
    <main className="min-h-screen bg-bg-warm">
      <HeroSlider />
      <ValueProps />
      <BrandManifesto />
      <CategoryGrid />
      <FeaturedProducts />
      <OurEssence />
      <BlogStories />
      <FavoriteProducts />
      <TestimonialsSection />
      <Newsletter />
    </main>
  );
}
