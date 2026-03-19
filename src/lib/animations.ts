import type { Variants, Transition } from "framer-motion";

// ─── Framer Motion Variants ─────────────────────────────────────────────────

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

export const fadeInDown: Variants = {
  hidden: { opacity: 0, y: -30 },
  visible: { opacity: 1, y: 0 },
};

export const fadeInLeft: Variants = {
  hidden: { opacity: 0, x: -30 },
  visible: { opacity: 1, x: 0 },
};

export const fadeInRight: Variants = {
  hidden: { opacity: 0, x: 30 },
  visible: { opacity: 1, x: 0 },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

// ─── Framer Motion Transitions ──────────────────────────────────────────────

export const springTransition: Transition = {
  type: "spring",
  stiffness: 100,
  damping: 20,
};

export const smoothTransition: Transition = {
  duration: 0.6,
  ease: [0.22, 1, 0.36, 1],
};

export const slowTransition: Transition = {
  duration: 0.9,
  ease: [0.22, 1, 0.36, 1],
};

// ─── GSAP Animation Configs ─────────────────────────────────────────────────

export const gsapDefaults = {
  duration: 1,
  ease: "power3.out",
} as const;

export const gsapScrollTriggerDefaults = {
  start: "top 80%",
  end: "bottom 20%",
  toggleActions: "play none none reverse",
} as const;

export const gsapFadeInUp = {
  from: { opacity: 0, y: 60 },
  to: { opacity: 1, y: 0, duration: 1, ease: "power3.out" },
} as const;

export const gsapFadeInLeft = {
  from: { opacity: 0, x: -60 },
  to: { opacity: 1, x: 0, duration: 1, ease: "power3.out" },
} as const;

export const gsapFadeInRight = {
  from: { opacity: 0, x: 60 },
  to: { opacity: 1, x: 0, duration: 1, ease: "power3.out" },
} as const;

export const gsapScaleIn = {
  from: { opacity: 0, scale: 0.85 },
  to: { opacity: 1, scale: 1, duration: 1.2, ease: "power3.out" },
} as const;

export const gsapParallax = {
  speed: 0.5,
  ease: "none",
} as const;

// ─── Carousel / Crossfade Variants ──────────────────────────────────────────

export const crossfadeVariants: Variants = {
  hidden: { opacity: 0, scale: 1.03 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.97 },
};

export const slideVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
  }),
};

// ─── Viewport / Intersection Presets ────────────────────────────────────────

export const viewportOnce = {
  once: true,
  margin: "-100px",
} as const;

export const viewportRepeat = {
  once: false,
  margin: "-100px",
} as const;
