"use client";

import Script from "next/script";
import { useEffect } from "react";
import { captureUTMParams } from "@/lib/tracking";

const GA_ID = process.env.NEXT_PUBLIC_GA4_ID;

export function AnalyticsProvider() {
  useEffect(() => {
    captureUTMParams();
  }, []);

  // Don't render GA scripts if no measurement ID configured
  if (!GA_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', {
            send_page_view: true,
          });
          window.gtag = gtag;
        `}
      </Script>
    </>
  );
}
