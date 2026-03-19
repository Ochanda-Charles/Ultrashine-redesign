"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { staggerContainer, staggerItem, smoothTransition, viewportOnce } from "@/lib/animations";

interface ProductsSectionProps {
  products?: Array<{ category: string; products: string[] }>;
  sectionLabel?: string;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

const defaultProducts = [
  { category: "Ceramic Coatings", brands: ["Ceramic Pro", "Gtechniq", "IGL Coatings", "Gyeon"] },
  { category: "Paint Protection Film", brands: ["XPEL Ultimate Plus", "SunTek Ultra", "3M Scotchgard Pro"] },
  { category: "Vinyl Wraps", brands: ["3M 2080", "Avery Dennison", "Inozetek", "Hexis"] },
  { category: "Detailing Products", brands: ["Meguiar's Professional", "Koch Chemie", "Sonax", "AutoFinesse"] },
  { category: "Window Films", brands: ["3M Ceramic IR", "XPEL Prime XR Plus", "SunTek CXP"] },
  { category: "Polishing Systems", brands: ["Rupes BigFoot", "Flex PXE", "Lake Country Pads"] },
];

export function ProductsSection({ products: cmsProducts, sectionLabel, sectionTitle, sectionSubtitle }: ProductsSectionProps) {
  const products = cmsProducts
    ? cmsProducts.map((p) => ({ category: p.category, brands: p.products }))
    : defaultProducts;
  return (
    <section className="bg-charcoal-800/50 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          label={sectionLabel || "What We Use"}
          title={sectionTitle || "Premium Products & Brands"}
          subtitle={sectionSubtitle || "We partner with the world's leading manufacturers to ensure every product we apply meets the highest standards."}
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
        >
          {products.map((product) => (
            <motion.div
              key={product.category}
              variants={staggerItem}
              transition={smoothTransition}
              className="rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6 transition-all duration-300 hover:border-brand-500/20"
            >
              <h3 className="mb-4 font-display text-lg font-bold text-white">
                {product.category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.brands.map((brand) => (
                  <span
                    key={brand}
                    className="rounded-full bg-charcoal-700/80 px-3 py-1.5 text-xs font-medium text-charcoal-200 transition-colors hover:bg-brand-500/10 hover:text-brand-400"
                  >
                    {brand}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
