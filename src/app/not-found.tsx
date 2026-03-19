import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-charcoal-900 px-6">
      <div className="max-w-md text-center">
        <span className="font-mono text-7xl font-bold text-brand-400">404</span>
        <h1 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
          Page Not Found
        </h1>
        <p className="mt-3 text-charcoal-300">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
