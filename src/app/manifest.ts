import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ultra Shine Auto — Premium Auto Detailing Nairobi",
    short_name: "Ultra Shine Auto",
    description:
      "East Africa's premier auto detailing garage. Car wrapping, PPF, ceramic coating, paint correction, and custom builds in Nairobi, Kenya.",
    start_url: "/",
    display: "standalone",
    background_color: "#111111",
    theme_color: "#E74C3C",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
