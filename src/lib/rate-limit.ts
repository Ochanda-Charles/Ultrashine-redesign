// ─── In-Memory Rate Limiter ─────────────────────────────────────────────────
// Sliding-window counter keyed by identifier (e.g. IP address).
// No external dependencies — resets on deploy/restart.

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetIn: number; // ms until window resets
}

class RateLimiter {
  private store = new Map<string, RateLimitEntry>();
  private maxRequests: number;
  private windowMs: number;
  private lastPrune = Date.now();

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  check(key: string): RateLimitResult {
    const now = Date.now();

    // Prune expired entries every 60s to prevent memory leaks
    if (now - this.lastPrune > 60_000) {
      this.prune(now);
    }

    const entry = this.store.get(key);

    // No entry or window expired → start fresh
    if (!entry || now >= entry.resetAt) {
      this.store.set(key, { count: 1, resetAt: now + this.windowMs });
      return { success: true, remaining: this.maxRequests - 1, resetIn: this.windowMs };
    }

    // Within window
    if (entry.count < this.maxRequests) {
      entry.count++;
      return {
        success: true,
        remaining: this.maxRequests - entry.count,
        resetIn: entry.resetAt - now,
      };
    }

    // Exceeded
    return {
      success: false,
      remaining: 0,
      resetIn: entry.resetAt - now,
    };
  }

  private prune(now: number) {
    for (const [key, entry] of this.store) {
      if (now >= entry.resetAt) {
        this.store.delete(key);
      }
    }
    this.lastPrune = now;
  }
}

/** Per-IP: 10 requests per 60s window */
export const ipLimiter = new RateLimiter(10, 60_000);

/** Global: 100 requests per 60s window (all IPs combined) */
export const globalLimiter = new RateLimiter(100, 60_000);
