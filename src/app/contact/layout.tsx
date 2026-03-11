import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Ultra Shine Auto | Book Your Service in Nairobi",
  description:
    "Get in touch with Ultra Shine Auto. Visit us on Rangwe Rd, Nairobi or chat on WhatsApp for fast quotes on detailing, ceramic coating, PPF, and wraps.",
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
