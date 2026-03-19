# Ultrashine Auto — Project Conventions

## Tech Stack
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 (no CSS modules)
- **Animations**: Framer Motion (UI transitions), GSAP (scroll-based animations)
- **Icons**: lucide-react
- **Theming**: next-themes
- **CMS**: Sanity v3 with `next-sanity`
- **Package Manager**: pnpm

## File Conventions
- Use App Router file conventions (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`)
- All components are **React Server Components** by default
- Add `"use client"` directive only when the component needs:
  - Event handlers (onClick, onChange, etc.)
  - React hooks (useState, useEffect, etc.)
  - Browser APIs (window, document, etc.)
  - Framer Motion or GSAP animations

## Project Structure
```
src/
├── app/             # Pages with layout.tsx and page.tsx per route
│   ├── studio/      # Sanity Studio (force-dynamic, "use client")
│   └── api/
│       └── revalidate/  # Sanity webhook → on-demand ISR
├── components/
│   ├── ui/          # Reusable UI primitives (Button, Card, Badge, etc.)
│   ├── sections/    # Page-level sections (Hero, ServiceGrid, etc.)
│   └── layout/      # Navbar, Footer, PageTransition
├── lib/             # Utilities, constants, animation configs
│   └── constants.ts # Static values for layout components (nav, contact, social)
├── sanity/
│   ├── env.ts       # apiVersion, dataset, projectId
│   ├── schemas/     # All document type schemas
│   └── lib/
│       ├── client.ts   # Sanity client
│       ├── fetch.ts    # sanityFetch() with ISR tags
│       ├── image.ts    # urlFor() helper
│       ├── queries.ts  # All GROQ queries
│       └── types.ts    # TypeScript interfaces for Sanity documents
public/
└── images/          # Local images (legacy + velocity gallery)
scripts/
└── migrate-to-sanity.ts  # One-time seeding script
```

## Styling Guidelines
- Tailwind CSS for all styling — no inline styles or CSS modules
- Mobile-first responsive design (`sm:`, `md:`, `lg:`, `xl:`)
- Brand color palette: `brand-*` (red #E74C3C), `charcoal-*`, `cream-*`, `racing-red`, `emerald-accent`
- Fonts: `font-display` (Playfair Display), `font-sans` (Plus Jakarta Sans), `font-mono` (JetBrains Mono)

## Animation Guidelines
- Use Framer Motion for: component mount/unmount, hover/tap, layout animations
- Use GSAP for: scroll-triggered animations, parallax, complex timelines
- Import presets from `@/lib/animations`
- Always wrap animated client components with `"use client"`

## CMS & Content (Sanity)

### Fetching data
```typescript
// In async RSC pages:
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_SERVICES_QUERY } from "@/sanity/lib/queries";
import type { SanityService } from "@/sanity/lib/types";

const services = await sanityFetch<SanityService[]>({
  query: ALL_SERVICES_QUERY,
  tags: ["service"],          // ISR cache tag — revalidated by webhook
});
```

### Images from Sanity
```typescript
import { urlFor } from "@/sanity/lib/image";
// In JSX:
<Image src={urlFor(item.image).width(800).height(600).url()} ... />
```

### Pattern: Server page → Client component
When a page needs both server-fetched data AND client interactivity (hooks, animations):
- `page.tsx` — async RSC, fetches data, passes as props
- `PageClient.tsx` — "use client", receives props, handles UI state

Examples: `gallery/GalleryClient.tsx`, `velocity-forged/VelocityForgedClient.tsx`

### Static constants (layout level)
Layout components (Navbar, Footer, FloatingWhatsApp) can't be async RSCs.
Their values come from `src/lib/constants.ts`:
- `PHONE`, `EMAIL`, `ADDRESS`
- `WHATSAPP_URL`, `INSTAGRAM_URL`, `FACEBOOK_URL`
- `BUSINESS_HOURS`, `navigation`

### ISR revalidation
- All fetches use `next: { revalidate: 60, tags: [...] }` — stale-while-revalidate 60s
- On-demand: Sanity sends webhook to `/api/revalidate` with `x-webhook-secret` header
- Tags match document `_type` (e.g. `"service"`, `"testimonial"`, `"galleryItem"`)

### Document types
`service` · `galleryItem` · `build` · `buildSpec` · `teamMember` · `award` ·
`testimonial` · `wheelProduct` · `blogPost` · `siteSettings` · `brandLogo`

## Image Optimization
- Use `next/image` for all images
- Sanity CDN: `cdn.sanity.io` configured in `next.config.ts` remotePatterns
- Local images in `public/images/`
- Always include `alt` text

## Code Style
- Prefer named exports for components
- Use `interface` over `type` for object shapes
- Destructure props in function parameters
- Keep components focused — extract logic into custom hooks in `src/lib/`
