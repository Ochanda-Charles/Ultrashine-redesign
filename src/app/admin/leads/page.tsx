import type { Metadata } from "next";
import { LeadsDashboard } from "./LeadsDashboard";

export const metadata: Metadata = {
  title: "Leads Dashboard",
  robots: { index: false, follow: false },
};

export default function AdminLeadsPage() {
  return <LeadsDashboard />;
}
