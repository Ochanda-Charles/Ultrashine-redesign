# Ultrashine Auto — Project Conventions

## Tech Stack
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 (no CSS modules)
- **Animations**: Framer Motion (UI transitions), GSAP (scroll-based animations)
- **Icons**: lucide-react
- **Theming**: next-themes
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
├── components/
│   ├── ui/          # Reusable UI primitives (Button, Card, Badge, etc.)
│   ├── sections/    # Page-level sections (Hero, ServiceGrid, etc.)
│   └── layout/      # Navbar, Footer, PageTransition
├── lib/             # Utilities, constants, animation configs
├── data/            # All content data as typed TypeScript constants
public/
└── images/          # Optimized images
```

## Styling Guidelines
- Tailwind CSS for all styling — no inline styles or CSS modules
- Mobile-first responsive design (`sm:`, `md:`, `lg:`, `xl:`)
- Brand color palette: `gold-*`, `charcoal-*`, `cream-*`, `racing-red`, `emerald-accent`
- Fonts: `font-display` (Playfair Display), `font-sans` (Plus Jakarta Sans), `font-mono` (JetBrains Mono)

## Animation Guidelines
- Use Framer Motion for: component mount/unmount, hover/tap, layout animations
- Use GSAP for: scroll-triggered animations, parallax, complex timelines
- Import presets from `@/lib/animations`
- Always wrap animated client components with `"use client"`

## Data & Content
- All content data lives in `src/data/` as typed constants
- Import from `@/data/site-data` for services, team, builds, wheels, contact, etc.
- Never hardcode content strings in components — always reference data files

## Image Optimization
- Use `next/image` for all images
- Remote patterns configured for `ultrashineauto.co.ke`
- Place local images in `public/images/`
- Always include `alt` text and appropriate `width`/`height`

## Code Style
- Prefer named exports for components
- Use `interface` over `type` for object shapes
- Destructure props in function parameters
- Keep components focused — extract logic into custom hooks in `src/lib/`
