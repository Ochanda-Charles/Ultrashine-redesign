"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { staggerContainer, staggerItem, smoothTransition, viewportOnce } from "@/lib/animations";

const products = [
  {
    category: "Ceramic Coatings",
    brands: ["Ceramic Pro", "Gtechniq", "IGL Coatings", "Gyeon"],
  },
  {
    category: "Paint Protection Film",
    brands: ["XPEL Ultimate Plus", "SunTek Ultra", "3M Scotchgard Pro"],
  },
  {
    category: "Vinyl Wraps",
    brands: ["3M 2080", "Avery Dennison", "Inozetek", "Hexis"],
  },
  {
    category: "Detailing Products",
    brands: ["Meguiar's Professional", "Koch Chemie", "Sonax", "AutoFinesse"],
  },
  {
    category: "Window Films",
    brands: ["3M Ceramic IR", "XPEL Prime XR Plus", "SunTek CXP"],
  },
  {
    category: "Polishing Systems",
    brands: ["Rupes BigFoot", "Flex PXE", "Lake Country Pads"],
  },
];

export function ProductsSection() {
  return (
    <section className="bg-charcoal-800/50 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          label="What We Use"
          title="Premium Products & Brands"
          subtitle="We partner with the world's leading manufacturers to ensure every product we apply meets the highest standards."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {products.map((product) => (
            <motion.div
              key={product.category}
              variants={staggerItem}
              transition={smoothTransition}
              className="rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6 transition-all duration-300 hover:border-gold-500/20"
            >
              <h3 className="mb-4 font-display text-lg font-bold text-white">
                {product.category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.brands.map((brand) => (
                  <span
                    key={brand}
                    className="rounded-full bg-charcoal-700/80 px-3 py-1.5 text-xs font-medium text-charcoal-200 transition-colors hover:bg-gold-500/10 hover:text-gold-400"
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
