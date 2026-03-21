# Changelog

All notable changes to this project will be documented in this file.

## [0.1.2.0] - 2026-03-21

### Added
- Mixed-model Gemini strategy for vehicle preview: standard model (gemini-2.5-flash-image) for simple edits, premium model (gemini-3.1-flash-image-preview) for complex services (rim-swap, ceramic-coating, paint-correction, ppf, combo mode)
- `BASE_URL` and `DEFAULT_OG_IMAGE` constants in `lib/constants.ts` as single source of truth
- Visual breadcrumb navigation on contact page

### Changed
- Vehicle preview API now selects model tier based on service complexity (~31% cost reduction, 3-4x faster for standard-tier services)
- All JSON-LD structured data uses `BASE_URL` constant instead of hardcoded URLs
- All page metadata uses `DEFAULT_OG_IMAGE` constant instead of hardcoded paths
- Sitemap and robots use `BASE_URL` constant for consistency

## [0.1.1.0] - 2026-03-21

### Added
- Comprehensive SEO metadata on all pages (keywords, OpenGraph, Twitter cards, canonical URLs)
- JSON-LD structured data: Organization, AutoRepair/LocalBusiness, Service, BreadcrumbList, ImageGallery, Product, Article schemas
- Dynamic sitemap (`sitemap.ts`) with all static routes + dynamic build/blog slugs, priorities, and change frequencies
- `robots.ts` allowing all crawlers, disallowing `/studio` and `/api/`, referencing sitemap
- PWA manifest (`manifest.ts`) with app name, theme color, and icons
- Visual breadcrumb navigation component on all inner pages with proper ARIA labels
- Internal linking sections on services page, blog posts, and build detail pages
- Preconnect hints for Sanity CDN in root layout
- Keyword-rich alt text on service, gallery, and build images
- Specific CTA text: "Get a {Service} Quote", "Explore This Build Story", "Book a Consultation"

### Changed
- Removed duplicate metadata from layout files (gallery, contact, velocity-forged) to prevent conflicts with page-level metadata
- Enhanced dynamic `generateMetadata()` on blog/[slug] and builds/[slug] with OG images, Twitter cards, and canonical URLs
- Improved robots directive with googleBot-specific settings (max-image-preview, max-snippet)

### Fixed
- Metadata conflicts where layout.tsx and page.tsx both exported metadata for the same route
