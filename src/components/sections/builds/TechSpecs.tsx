"use client";

import { useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import {
  Gauge,
  Paintbrush,
  Armchair,
  Zap,
  Cog,
  Fuel,
  Disc3,
  Wind,
} from "lucide-react";
import { fadeInUp, smoothTransition, viewportOnce } from "@/lib/animations";

interface SpecItem {
  label: string;
  value: string;
  icon: React.ReactNode;
}

interface Tab {
  id: string;
  label: string;
  specs: SpecItem[];
}


interface TechSpecsProps {
  specTabs?: Array<{ tabName: string; specs: string[] }>;
}

function buildTabsFromCMS(cmsTabs: Array<{ tabName: string; specs: string[] }>): Tab[] {
  const iconMap: Record<string, React.ReactNode> = {
    performance: <Zap className="h-4 w-4" />,
    exterior: <Paintbrush className="h-4 w-4" />,
    interior: <Armchair className="h-4 w-4" />,
  };

  return cmsTabs.map((tab) => ({
    id: tab.tabName.toLowerCase().replace(/\s+/g, "-"),
    label: tab.tabName,
    specs: tab.specs.map((spec) => {
      const [label, ...rest] = spec.split(": ");
      const value = rest.join(": ") || label;
      const defaultIcon = iconMap[tab.tabName.toLowerCase()] || <Cog className="h-4 w-4" />;
      return {
        label: rest.length > 0 ? label : "",
        value,
        icon: defaultIcon,
      };
    }),
  }));
}

export function TechSpecs({ specTabs }: TechSpecsProps) {
  const displayTabs = specTabs && specTabs.length > 0 ? buildTabsFromCMS(specTabs) : [];
  const [activeTab, setActiveTab] = useState(displayTabs[0]?.id ?? "performance");

  if (displayTabs.length === 0) return null;

  const currentTab = displayTabs.find((t) => t.id === activeTab) ?? displayTabs[0];

  return (
    <section className="bg-charcoal-800/50 py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          transition={smoothTransition}
          className="mb-8 text-center sm:mb-12"
        >
          <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-brand-400 sm:text-sm">
            Technical Specifications
          </span>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl lg:text-5xl">
            Under the <span className="text-brand-400">Surface</span>
          </h2>
        </motion.div>

        {/* Tabs */}
        <LayoutGroup>
          <div className="mb-8 flex justify-center sm:mb-10">
            <div className="inline-flex w-full max-w-sm rounded-xl border border-charcoal-600 bg-charcoal-800 p-1 sm:w-auto sm:max-w-none">
              {displayTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-200 sm:flex-none sm:px-5 sm:py-2.5 sm:text-sm ${
                    activeTab === tab.id
                      ? "text-charcoal-900"
                      : "text-charcoal-300 hover:text-white"
                  }`}
                >
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="active-tab-bg"
                      className="absolute inset-0 rounded-lg bg-brand-400"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </LayoutGroup>

        {/* Specs grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3"
          >
            {currentTab.specs.map((spec, i) => (
              <motion.div
                key={spec.label || `${activeTab}-spec-${i}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.4 }}
                className="group flex items-center gap-3 rounded-xl border border-charcoal-700 bg-charcoal-800 px-4 py-3 transition-colors duration-200 hover:border-brand-500/30 hover:bg-charcoal-700/50 sm:gap-4 sm:px-5 sm:py-4"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400 transition-colors duration-200 group-hover:bg-brand-500/20 sm:h-9 sm:w-9">
                  {spec.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-charcoal-400 sm:text-xs">
                    {spec.label}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-white sm:text-sm">
                    {spec.value}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
