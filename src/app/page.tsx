import { HeroSection } from "@/components/sections/home/HeroSection";
import { BrandTickerSection } from "@/components/sections/home/BrandTickerSection";
import { WhyChooseSection } from "@/components/sections/home/WhyChooseSection";
import { FeaturedBuildSection } from "@/components/sections/home/FeaturedBuildSection";
import { ServicesPreviewSection } from "@/components/sections/home/ServicesPreviewSection";
import { AwardsSection } from "@/components/sections/home/AwardsSection";
import { TestimonialsSection } from "@/components/sections/home/TestimonialsSection";
import { CTABannerSection } from "@/components/sections/home/CTABannerSection";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <BrandTickerSection />
      <WhyChooseSection />
      <FeaturedBuildSection />
      <ServicesPreviewSection />
      <AwardsSection />
      <TestimonialsSection />
      <CTABannerSection />
    </main>
  );
}
