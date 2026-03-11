import type { Metadata } from "next";
import { BuildHero } from "@/components/sections/builds/BuildHero";
import { BuildStory } from "@/components/sections/builds/BuildStory";
import { MultiAngleShowcase } from "@/components/sections/builds/MultiAngleShowcase";
import { TechSpecs } from "@/components/sections/builds/TechSpecs";
import { DynoResults } from "@/components/sections/builds/DynoResults";
import { BuildGallery } from "@/components/sections/builds/BuildGallery";
import { BuildCTA } from "@/components/sections/builds/BuildCTA";

export const metadata: Metadata = {
  title: "B8.5A5 Mutetezi | 550BHP Audi A5 Custom Build by Ultra Shine Auto",
  description:
    "The Ultra Shine Signature Build: Audi A5 B8.5 transformed into a 550BHP performance sculpture. Full build story, specs, dyno results, and gallery.",
};

export default function B8BuildPage() {
  return (
    <main>
      <BuildHero />
      <BuildStory />
      <MultiAngleShowcase />
      <TechSpecs />
      <DynoResults />
      <BuildGallery />
      <BuildCTA />
    </main>
  );
}
