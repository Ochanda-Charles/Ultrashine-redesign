import type { Metadata } from "next";
import { AboutHero } from "@/components/sections/about/AboutHero";
import { OurStory } from "@/components/sections/about/OurStory";
import { MissionValues } from "@/components/sections/about/MissionValues";
import { StatsSection } from "@/components/sections/about/StatsSection";
import { LeadershipSection } from "@/components/sections/about/LeadershipSection";

export const metadata: Metadata = {
  title: "About Ultra Shine Auto | Award-Winning Auto Body Shop Nairobi",
  description:
    "Meet the team behind East Africa's premier auto detailing studio. Our story, mission, values, and the passionate experts behind every flawless finish.",
};

export default function AboutPage() {
  return (
    <main>
      <AboutHero />
      <OurStory />
      <MissionValues />
      <StatsSection />
      <LeadershipSection />
    </main>
  );
}
