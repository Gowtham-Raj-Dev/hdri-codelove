import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import AdSenseScript from "@/components/AdSenseScript";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { ADSENSE_CLIENT } from "@/lib/adsense";
import { asset } from "@/lib/asset";
import { siteJsonLd } from "@/lib/seo";
import { GA_ID, OG_IMAGE, SITE } from "@/lib/site";
import { Figtree, IBM_Plex_Mono, Outfit } from "next/font/google";
import { ADMAVEN_SCRIPT } from "@/lib/admaven";

const fontBody = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const fontDisplay = Outfit({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600", "700"], display: "swap" });
const fontCode = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-code", weight: ["400", "500", "600"], display: "swap" });

export const viewport: Viewport = { themeColor: "#07070b" };

const TITLE = "640+ Free CC0 HDRI Skies & 3D Light Studio | HDRI Studio";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: "%s | HDRI Studio by CodeLove" },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.creator, url: SITE.creatorUrl }],
  creator: SITE.creator,
  publisher: SITE.brand,
  category: "3d graphics",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  icons: {
    icon: [
      { url: asset("/favicon.ico?v=2"), sizes: "16x16 32x32 48x48" },
      { url: asset("/icon.svg?v=2"), type: "image/svg+xml" },
      { url: asset("/icons/icon-192.png?v=2"), sizes: "192x192", type: "image/png" },
    ],
    shortcut: asset("/favicon.ico?v=2"),
    apple: [{ url: asset("/apple-icon.png?v=2"), sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE.name,
    title: TITLE,
    description: SITE.description,
    images: [{ url: OG_IMAGE.url, width: OG_IMAGE.width, height: OG_IMAGE.height, alt: OG_IMAGE.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: SITE.description,
    images: [OG_IMAGE.url],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fontBody.variable} ${fontDisplay.variable} ${fontCode.variable}`}>
      <head>
        {/* AdMaven Pop + Floater: switch on or off in src/lib/admaven.ts */}
        {ADMAVEN_SCRIPT ? <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ADMAVEN_SCRIPT }} /> : null}
      </head>
      <body className="flex min-h-screen flex-col text-fg">
        <JsonLd data={siteJsonLd()} />
        <Script src="https://admin.codelove.in/t.js" strategy="afterInteractive" />
        {ADSENSE_CLIENT && <AdSenseScript client={ADSENSE_CLIENT} />}
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}</Script>
          </>
        )}
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
