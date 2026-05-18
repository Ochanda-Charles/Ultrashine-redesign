"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { buttonStyles } from "@/components/ui/Button";
import { fadeInUp, smoothTransition, viewportOnce } from "@/lib/animations";
import { trackAction } from "@/lib/tracking";

interface QuoteRequestFormProps {
  whatsappUrl: string;
}

const SERVICE_OPTIONS = [
  "Ceramic Coating",
  "Paint Protection Film",
  "Vinyl Wrap",
  "Window Tinting",
  "Paint Correction",
  "Interior Detailing",
  "Custom Build",
  "Other",
] as const;

function getDevice(): string {
  if (typeof navigator === "undefined") return "unknown";
  return /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : "desktop";
}

export function QuoteRequestForm({ whatsappUrl }: QuoteRequestFormProps) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    setError(null);
    setStatus("submitting");

    const formData = new FormData(e.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      serviceInterest: String(formData.get("serviceInterest") ?? ""),
      vehicle: String(formData.get("vehicle") ?? ""),
      message: String(formData.get("message") ?? ""),
      sourcePage: "contact",
      device: getDevice(),
    };

    try {
      const res = await fetch("/api/leads/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      trackAction("quote_submit", "contact", payload.serviceInterest);
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("idle");
    }
  }

  const fieldClasses =
    "w-full rounded-xl border border-charcoal-700 bg-charcoal-900 px-4 py-3 text-sm text-white placeholder:text-charcoal-500 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30";
  const labelClasses =
    "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-400";

  if (status === "success") {
    return (
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={smoothTransition}
        className="rounded-2xl border border-brand-500/30 bg-charcoal-800 p-8 text-center"
      >
        <CheckCircle2
          className="mx-auto mb-4 h-12 w-12 text-brand-400"
          aria-hidden="true"
        />
        <h3 className="font-display text-2xl font-bold text-white">
          Request received
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-300">
          Thanks — we&rsquo;ll be in touch within one business day. For a faster
          response, continue the conversation on WhatsApp.
        </p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${buttonStyles({ variant: "whatsapp", size: "md" })} mt-6`}
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          Continue on WhatsApp
        </a>
      </motion.div>
    );
  }

  return (
    <motion.form
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      transition={smoothTransition}
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6 sm:p-8"
    >
      <div>
        <h3 className="font-display text-2xl font-bold text-white">
          Request a quote
        </h3>
        <p className="mt-2 text-sm text-charcoal-300">
          Prefer the web? Send us the details and we&rsquo;ll get back to you.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="qr-name" className={labelClasses}>
            Name
          </label>
          <input
            id="qr-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            minLength={2}
            maxLength={80}
            className={fieldClasses}
            placeholder="Full name"
          />
        </div>

        <div>
          <label htmlFor="qr-phone" className={labelClasses}>
            Phone
          </label>
          <input
            id="qr-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            className={fieldClasses}
            placeholder="+254 7XX XXX XXX"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="qr-email" className={labelClasses}>
            Email <span className="font-normal normal-case text-charcoal-500">(optional)</span>
          </label>
          <input
            id="qr-email"
            name="email"
            type="email"
            autoComplete="email"
            className={fieldClasses}
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="qr-service" className={labelClasses}>
            Service interest
          </label>
          <select
            id="qr-service"
            name="serviceInterest"
            defaultValue=""
            className={fieldClasses}
          >
            <option value="" disabled>
              Select a service…
            </option>
            {SERVICE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="qr-vehicle" className={labelClasses}>
            Vehicle <span className="font-normal normal-case text-charcoal-500">(optional)</span>
          </label>
          <input
            id="qr-vehicle"
            name="vehicle"
            type="text"
            maxLength={80}
            className={fieldClasses}
            placeholder="e.g. 2022 Porsche 911"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="qr-message" className={labelClasses}>
            Message <span className="font-normal normal-case text-charcoal-500">(optional)</span>
          </label>
          <textarea
            id="qr-message"
            name="message"
            rows={4}
            maxLength={500}
            className={fieldClasses}
            placeholder="Tell us about your vehicle and what you&rsquo;re looking for."
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 text-sm text-brand-300"
        >
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-charcoal-500">
          By submitting, you agree to be contacted about your request.
        </p>
        <button
          type="submit"
          disabled={status === "submitting"}
          className={`${buttonStyles({ variant: "primary", size: "lg" })} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {status === "submitting" ? "Sending…" : "Send request"}
        </button>
      </div>
    </motion.form>
  );
}
