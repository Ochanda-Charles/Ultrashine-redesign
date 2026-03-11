import { siteMetadata } from "@/data/site-data";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="font-display text-5xl font-bold text-white">
        {siteMetadata.name}
      </h1>
      <p className="mt-4 text-lg text-charcoal-300">
        {siteMetadata.tagline}
      </p>
    </main>
  );
}
