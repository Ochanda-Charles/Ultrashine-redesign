"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { navigation } from "@/lib/constants";
import { buttonStyles } from "@/components/ui/Button";

// Inline SVG wheel for the Velocity Forged animation
function WheelIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
      {/* 5 spokes */}
      {[0, 72, 144, 216, 288].map((deg) => (
        <line
          key={deg}
          x1="12"
          y1="5"
          x2="12"
          y2="9"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
    </svg>
  );
}

const VELOCITY_HREF = "/velocity-forged";

// Synthesised metal clash/sword clang using Web Audio API — no external files
function playWheelSound() {
  try {
    const ctx = new AudioContext();
    const now = ctx.currentTime;

    // Layer 1: Harsh initial impact — burst of broadband noise with
    // sharp attack simulating metal-on-metal contact
    const impactLen = Math.round(ctx.sampleRate * 0.08);
    const impactBuf = ctx.createBuffer(1, impactLen, ctx.sampleRate);
    const impactData = impactBuf.getChannelData(0);
    for (let i = 0; i < impactLen; i++) {
      // Shape as sharp transient that decays fast
      impactData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (impactLen * 0.15));
    }
    const impact = ctx.createBufferSource();
    impact.buffer = impactBuf;
    const impactGain = ctx.createGain();
    impactGain.gain.setValueAtTime(0.25, now);
    impact.connect(impactGain).connect(ctx.destination);
    impact.start(now);

    // Layer 2: Metallic ring-out — multiple inharmonic frequencies like
    // vibrating steel blades (inharmonic partials are what make metal
    // sound different from bells or strings)
    const clangFreqs = [1350, 2150, 3400, 4750, 6800];
    const clangDecays = [0.5, 0.4, 0.3, 0.25, 0.15];
    clangFreqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, now);
      // Slight pitch drop as vibration settles
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + clangDecays[i]);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + clangDecays[i]);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + clangDecays[i] + 0.05);
    });

    // Layer 3: Scraping overtone — high-passed noise with resonant peak
    // for the "shing" sliding-metal quality
    const shingLen = Math.round(ctx.sampleRate * 0.35);
    const shingBuf = ctx.createBuffer(1, shingLen, ctx.sampleRate);
    const shingData = shingBuf.getChannelData(0);
    for (let i = 0; i < shingLen; i++) shingData[i] = Math.random() * 2 - 1;
    const shing = ctx.createBufferSource();
    shing.buffer = shingBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(5000, now);
    bp.frequency.exponentialRampToValueAtTime(2500, now + 0.3);
    bp.Q.value = 5;
    const shingGain = ctx.createGain();
    shingGain.gain.setValueAtTime(0.08, now);
    shingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    shing.connect(bp).connect(shingGain).connect(ctx.destination);
    shing.start(now);
    shing.stop(now + 0.35);

    setTimeout(() => ctx.close(), 1500);
  } catch {
    // Silently fail — sound is non-essential
  }
}

interface NavbarProps {
  logoUrl?: string;
}

export function Navbar({ logoUrl }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [vfAnimating, setVfAnimating] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  // Intersection observer for scroll-triggered style change
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { threshold: 0 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileOpen) setMobileOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [mobileOpen]);

  const toggleMobile = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);

  // Velocity Forged click handler — triggers wheel animation then navigates
  const handleVelocityClick = useCallback(
    (e: React.MouseEvent | React.KeyboardEvent, fromMobile = false) => {
      // Keyboard: only trigger on Enter/Space
      if ("key" in e && e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (vfAnimating) return;

      setVfAnimating(true);
      playWheelSound();
      // Navigate after the animation completes (~1.2s)
      setTimeout(() => {
        if (fromMobile) setMobileOpen(false);
        router.push(VELOCITY_HREF);
        // Reset animation state after navigation starts
        setTimeout(() => setVfAnimating(false), 400);
      }, 1200);
    },
    [vfAnimating, router]
  );

  return (
    <>
      {/* Sentinel element for intersection observer */}
      <div
        ref={sentinelRef}
        className="pointer-events-none absolute top-0 left-0 h-px w-full"
        aria-hidden="true"
      />

      <header className="pointer-events-none fixed top-0 right-0 left-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5 lg:px-8 lg:pt-6">
        <nav
          className={`pointer-events-auto mx-auto flex max-w-6xl items-center rounded-2xl border transition-all duration-500 ${
            scrolled
              ? "border-white/10 bg-charcoal-900/80 py-2 px-3 shadow-2xl shadow-black/30 backdrop-blur-xl sm:py-2.5 sm:px-5"
              : "border-white/[0.07] bg-white/[0.04] py-2.5 px-3 backdrop-blur-md sm:py-3 sm:px-5"
          }`}
        >
          {/* Logo — left */}
          <div className="min-w-0 flex-1">
            <Link
              href="/"
              className="transition-opacity hover:opacity-80"
            >
              <Image
                src={logoUrl || "/ultrashine_auto_logo.png"}
                alt="Ultrashine Auto"
                width={160}
                height={48}
                priority
                className="h-7 w-auto transition-all duration-300 sm:h-8"
              />
            </Link>
          </div>

          {/* Nav links — center */}
          <div className="hidden items-center gap-0.5 lg:flex">
            {navigation.map((item) =>
              item.href === VELOCITY_HREF ? (
                <button
                  key={item.href}
                  type="button"
                  role="link"
                  onClick={handleVelocityClick}
                  onKeyDown={handleVelocityClick}
                  className={`relative overflow-hidden rounded-lg px-3.5 py-1.5 text-sm transition-all duration-200 ${
                    pathname === item.href
                      ? "bg-white/10 text-brand-400"
                      : "text-white/50 hover:bg-white/5 hover:text-white/80"
                  }`}
                >
                  {/* Silver wheel — rolls left to right through the button */}
                  <motion.span
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2"
                    initial={false}
                    animate={
                      vfAnimating
                        ? {
                            opacity: [0, 1, 1, 1, 0],
                            x: ["-110%", "0%", "50%", "100%", "110%"],
                            rotate: [0, 360, 540, 680, 720],
                            scale: [0.6, 1.2, 1.3, 1.2, 0.6],
                          }
                        : { opacity: 0, x: "-110%", rotate: 0, scale: 0.6 }
                    }
                    transition={
                      vfAnimating
                        ? {
                            duration: 0.85,
                            ease: [0.16, 1, 0.3, 1],
                            times: [0, 0.2, 0.5, 0.8, 1],
                          }
                        : { duration: 0 }
                    }
                  >
                    <WheelIcon className="h-10 w-10 text-[#C0C0C0] drop-shadow-[0_0_6px_rgba(192,192,192,0.6)]" />
                  </motion.span>

                  {/* Blade glint — diagonal metallic sweep across the button */}
                  <motion.span
                    className="pointer-events-none absolute inset-0"
                    initial={false}
                    animate={
                      vfAnimating
                        ? { x: ["-120%", "120%"] }
                        : { x: "-120%" }
                    }
                    transition={
                      vfAnimating
                        ? { duration: 0.5, delay: 0.55, ease: [0.22, 1, 0.36, 1] }
                        : { duration: 0 }
                    }
                    style={{
                      background:
                        "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.5) 45%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0.5) 55%, transparent 65%)",
                    }}
                  />
                  <span className="relative z-10 font-display italic tracking-wide">
                    {item.label}
                  </span>
                </button>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                    pathname === item.href
                      ? "bg-white/10 text-brand-400"
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
          </div>

          {/* CTA + hamburger — right */}
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-lg bg-brand-400 px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-brand-500/20 transition-all hover:bg-brand-300 sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm"
            >
              Book Service
            </Link>

            <button
              onClick={toggleMobile}
              className="rounded-lg p-2 text-white transition-colors hover:bg-white/10 lg:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile full-screen overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-charcoal-900/98 backdrop-blur-xl"
          >
            <nav className="flex flex-col items-center gap-6">
              {navigation.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.06, duration: 0.4 }}
                >
                  {item.href === VELOCITY_HREF ? (
                    <button
                      type="button"
                      role="link"
                      onClick={(e) => handleVelocityClick(e, true)}
                      className={`relative overflow-hidden font-display text-2xl font-semibold italic tracking-wide transition-colors ${
                        pathname === item.href
                          ? "text-brand-400"
                          : "text-white/50 hover:text-brand-400"
                      }`}
                    >
                      {/* Silver wheel — rolls left to right through the button */}
                      <motion.span
                        className="pointer-events-none absolute top-1/2 -translate-y-1/2"
                        initial={false}
                        animate={
                          vfAnimating
                            ? {
                                opacity: [0, 1, 1, 1, 0],
                                x: ["-110%", "0%", "50%", "100%", "110%"],
                                rotate: [0, 360, 540, 680, 720],
                                scale: [0.6, 1.2, 1.3, 1.2, 0.6],
                              }
                            : { opacity: 0, x: "-110%", rotate: 0, scale: 0.6 }
                        }
                        transition={
                          vfAnimating
                            ? {
                                duration: 0.85,
                                ease: [0.16, 1, 0.3, 1],
                                times: [0, 0.2, 0.5, 0.8, 1],
                              }
                            : { duration: 0 }
                        }
                      >
                        <WheelIcon className="h-14 w-14 text-[#C0C0C0] drop-shadow-[0_0_8px_rgba(192,192,192,0.6)]" />
                      </motion.span>

                      {/* Blade glint sweep */}
                      <motion.span
                        className="pointer-events-none absolute inset-0"
                        initial={false}
                        animate={
                          vfAnimating
                            ? { x: ["-120%", "120%"] }
                            : { x: "-120%" }
                        }
                        transition={
                          vfAnimating
                            ? { duration: 0.5, delay: 0.55, ease: [0.22, 1, 0.36, 1] }
                            : { duration: 0 }
                        }
                        style={{
                          background:
                            "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.5) 45%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0.5) 55%, transparent 65%)",
                        }}
                      />
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`font-display text-2xl font-semibold transition-colors ${
                        pathname === item.href
                          ? "text-brand-400"
                          : "text-white hover:text-brand-400"
                      }`}
                    >
                      {item.label}
                    </Link>
                  )}
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.05 + navigation.length * 0.06,
                  duration: 0.4,
                }}
              >
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className={buttonStyles({ variant: "primary", size: "lg" })}
                >
                  Book Service
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page-level "switching company" wipe overlay for Velocity Forged */}
      <AnimatePresence>
        {vfAnimating && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[60] origin-left"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              scaleX: { duration: 0.7, delay: 0.45, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.3, delay: 1.15 },
            }}
            style={{ transformOrigin: "left" }}
          >
            {/* Dark wipe panel */}
            <div className="absolute inset-0 bg-charcoal-900" />
            {/* Subtle brand accent line at the leading edge */}
            <motion.div
              className="absolute top-0 right-0 bottom-0 w-px bg-brand-400/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.7, delay: 0.45, times: [0, 0.1, 0.8, 1] }}
            />
            {/* Centered branding hint during transition */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.75 }}
                className="flex items-center gap-3 text-white/80"
              >
                <WheelIcon className="h-8 w-8 animate-spin text-[#C0C0C0] drop-shadow-[0_0_8px_rgba(192,192,192,0.4)]" />
                <span className="font-display text-lg font-semibold tracking-wide">
                  Velocity Forged
                </span>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
