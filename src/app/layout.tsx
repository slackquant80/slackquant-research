import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ExternalLinkPolicy } from "@/components/ExternalLinkPolicy";
import { site } from "@/data/site";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://research.slackquant.com";
const gaMeasurementId = "G-6GE45R8S4F";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: site.name,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  alternates: { types: { "application/rss+xml": "/blog/feed.xml" } },
  verification: {
    other: {
      "naver-site-verification": "020357b85fccf2b9789761b19856fbe92abc4290",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
        <ExternalLinkPolicy />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            // Local builds, preview hosts and alternate domains must not send
            // measurements to the production research property.
            if (window.location.protocol === 'https:' &&
                window.location.hostname === 'research.slackquant.com') {
              window.dataLayer = window.dataLayer || [];
              window.gtag = function(){window.dataLayer.push(arguments);};
              window.gtag('js', new Date());
              window.gtag('config', '${gaMeasurementId}');
              const tag = document.createElement('script');
              tag.async = true;
              tag.src = 'https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}';
              document.head.appendChild(tag);
            }
          `}
        </Script>
      </body>
    </html>
  );
}
