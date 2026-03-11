import type { Metadata } from "next";
import { ServicesHero } from "@/components/sections/services/ServicesHero";
import { ServicesList } from "@/components/sections/services/ServicesList";
import { ProductsSection } from "@/components/sections/services/ProductsSection";
import { ProcessTimeline } from "@/components/sections/services/ProcessTimeline";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore Ultrashine Auto's full range of premium auto detailing services — paint correction, ceramic coating, PPF, vinyl wrapping, interior detailing, and more.",
};

export default function ServicesPage() {
  return (
    <main>
      <ServicesHero />
      <ServicesList />
      <ProductsSection />
      <ProcessTimeline />
    </main>
  );
}
