interface JsonLdProps {
  data: Record<string, unknown>;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

// ─── Organization + LocalBusiness (homepage) ────────────────────────────────

export function OrganizationJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Ultra Shine Auto",
    url: "https://ultrashineauto.co.ke",
    logo: "https://ultrashineauto.co.ke/ultrashine_auto_logo.png",
    description:
      "East Africa's premier auto detailing garage. Professional car wrapping, PPF, ceramic coating, paint correction, and custom builds in Nairobi, Kenya.",
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+254748706420",
      contactType: "customer service",
      areaServed: ["KE", "UG", "TZ"],
      availableLanguage: ["English", "Swahili"],
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rangwe Rd, Industrial Area",
      addressLocality: "Nairobi",
      addressCountry: "KE",
    },
    sameAs: [
      "https://instagram.com/ultrashineauto",
      "https://facebook.com/ultrashineauto",
    ],
  };
  return <JsonLd data={data} />;
}

export function LocalBusinessJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    name: "Ultra Shine Auto",
    image: "https://ultrashineauto.co.ke/ultrashine_auto_logo.png",
    url: "https://ultrashineauto.co.ke",
    telephone: "+254748706420",
    email: "info@ultrashineauto.co.ke",
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rangwe Rd, Industrial Area",
      addressLocality: "Nairobi",
      addressCountry: "KE",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: -1.3076,
      longitude: 36.8486,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "09:00",
        closes: "16:00",
      },
    ],
    areaServed: [
      { "@type": "Country", name: "Kenya" },
      { "@type": "Country", name: "Uganda" },
      { "@type": "Country", name: "Tanzania" },
    ],
  };
  return <JsonLd data={data} />;
}

// ─── BreadcrumbList (inner pages) ───────────────────────────────────────────

interface BreadcrumbItem {
  name: string;
  href: string;
}

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `https://ultrashineauto.co.ke${item.href}`,
    })),
  };
  return <JsonLd data={data} />;
}

// ─── Service (services page) ────────────────────────────────────────────────

interface ServiceJsonLdItem {
  name: string;
  description: string;
  image?: string;
}

export function ServicesJsonLd({ services }: { services: ServiceJsonLdItem[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: services.map((service, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        name: service.name,
        description: service.description,
        provider: {
          "@type": "AutoRepair",
          name: "Ultra Shine Auto",
          url: "https://ultrashineauto.co.ke",
        },
        areaServed: {
          "@type": "City",
          name: "Nairobi",
        },
        ...(service.image ? { image: service.image } : {}),
      },
    })),
  };
  return <JsonLd data={data} />;
}

// ─── ImageGallery (gallery page) ────────────────────────────────────────────

interface GalleryImage {
  url: string;
  caption: string;
}

export function ImageGalleryJsonLd({ images }: { images: GalleryImage[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: "Ultra Shine Auto Portfolio",
    description: "Car detailing results and vehicle transformations by Ultra Shine Auto in Nairobi, Kenya.",
    url: "https://ultrashineauto.co.ke/gallery",
    image: images.map((img) => ({
      "@type": "ImageObject",
      url: img.url,
      caption: img.caption,
    })),
  };
  return <JsonLd data={data} />;
}

// ─── Product (Velocity Forged page) ─────────────────────────────────────────

interface WheelProduct {
  name: string;
  description?: string;
  image?: string;
}

export function ProductListJsonLd({ products }: { products: WheelProduct[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Velocity Forged Wheels",
    description: "Premium forged performance wheels available at Ultra Shine Auto, Nairobi.",
    url: "https://ultrashineauto.co.ke/velocity-forged",
    itemListElement: products.map((product, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: product.name,
        description: product.description ?? `${product.name} — forged performance wheel`,
        brand: { "@type": "Brand", name: "Velocity Forged" },
        ...(product.image ? { image: product.image } : {}),
        offers: {
          "@type": "Offer",
          availability: "https://schema.org/InStock",
          priceCurrency: "KES",
          seller: {
            "@type": "AutoRepair",
            name: "Ultra Shine Auto",
            url: "https://ultrashineauto.co.ke",
          },
        },
      },
    })),
  };
  return <JsonLd data={data} />;
}

// ─── Article (blog posts) ───────────────────────────────────────────────────

interface ArticleJsonLdProps {
  title: string;
  description: string;
  url: string;
  image?: string;
  publishedAt?: string;
  category?: string;
}

export function ArticleJsonLd({ title, description, url, image, publishedAt, category }: ArticleJsonLdProps) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url,
    ...(image ? { image } : {}),
    ...(publishedAt ? { datePublished: publishedAt } : {}),
    ...(category ? { articleSection: category } : {}),
    author: {
      "@type": "Organization",
      name: "Ultra Shine Auto",
      url: "https://ultrashineauto.co.ke",
    },
    publisher: {
      "@type": "Organization",
      name: "Ultra Shine Auto",
      logo: {
        "@type": "ImageObject",
        url: "https://ultrashineauto.co.ke/ultrashine_auto_logo.png",
      },
    },
  };
  return <JsonLd data={data} />;
}
