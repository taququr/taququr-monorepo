import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import NextTopLoader from "nextjs-toploader";

import { Footer, Header, Toaster } from "@taququr/ui";

import { headerConfig } from "@/config/header";
import { footerConfig } from "@/config/footer";
import { siteConfig } from "@/config/site";
import { ThemeProvider } from "@/components/theme-provider";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.identity.url),
  title: siteConfig.identity.name,
  description: siteConfig.identity.description,
  keywords: ["landing page", "taququr", "minimalist", "multi theme"],
  openGraph: {
    title: siteConfig.identity.name,
    description: siteConfig.identity.description,
    url: siteConfig.identity.url,
    siteName: siteConfig.identity.name,
    locale: "en_US",
    type: "website",
    images: [
      { url: "/og-image.png", width: 1200, height: 630, alt: siteConfig.identity.name },
    ],
  },
  // twitter: {
  //   card: "summary_large_image",
  //   title: "PLACEHOLDER — twitter title",
  //   description: siteConfig.identity.description,
  //   // creator/site handles once known
  // },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: siteConfig.identity.name,
  description: siteConfig.identity.description,
  url: siteConfig.identity.url,
  brand: { "@type": "Organization", name: siteConfig.identity.name },
  // offers: {
  //   "@type": "Offer",
  //   price: "0",
  //   priceCurrency: "USD",
  //   availability: "https://schema.org/InStock",
  // },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-60 focus:rounded-md focus:border focus:border-border focus:bg-background focus:px-4 focus:py-2 focus:text-sm"
        >
          Skip to content
        </a>
        <NextTopLoader
          color="#38bdf8"
          initialPosition={0.08}
          height={3}
          showSpinner={false}
          easing="ease"
          speed={200}
        />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Header config={headerConfig} />
          {children}
          <Toaster />
          <Footer config={footerConfig} />
        </ThemeProvider>
      </body>
    </html>
  );
}
