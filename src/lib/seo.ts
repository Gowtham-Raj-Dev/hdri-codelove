import { SITE } from "./site";

export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    publisher: {
      "@type": "Organization",
      name: SITE.brand,
      url: SITE.brandUrl,
    },
  };
}

export function hdriJsonLd(opts: {
  name: string;
  description: string;
  url: string;
  category: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "3DModel",
    name: opts.name,
    description: opts.description,
    url: opts.url,
    license: "https://creativecommons.org/publicdomain/zero/1.0/",
    isAccessibleForFree: true,
    genre: opts.category,
    creator: {
      "@type": "Organization",
      name: SITE.brand,
      url: SITE.brandUrl,
    },
  };
}
