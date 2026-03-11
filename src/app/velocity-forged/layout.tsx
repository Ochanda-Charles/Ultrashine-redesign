import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Velocity Forged Wheels | Premium Bespoke Performance Wheels",
  description:
    "World-class forged performance wheels available exclusively through Ultra Shine Auto in East Africa. Aerospace aluminum, CNC-machined, custom finishes.",
};

export default function VelocityForgedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
