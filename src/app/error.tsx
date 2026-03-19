"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[error-boundary]", error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-charcoal-900 px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 h-px w-16 bg-gradient-to-r from-transparent via-brand-400 to-transparent" />
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mt-4 text-charcoal-300">
          An unexpected error occurred. Please try again, or contact us if the
          problem persists.
        </p>
        <button
          onClick={reset}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
        >
          Try Again
        </button>
      </div>
    </main>
  );
}
