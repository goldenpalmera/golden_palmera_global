const SITE_URL = "https://goldenpalmeraglobal.com";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const GPG_LOGO = `${SITE_URL}/images/Golden-Palmera-Global-Emblem.png`;

export const organizationJsonLd = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: "Golden Palmera Global",
  alternateName: "GPG",
  url: `${SITE_URL}/`,
  description:
    "Golden Palmera Global is an African agribusiness and agricultural commodities company connecting quality agricultural products with local and international markets through sourcing, aggregation, quality control, processing, packaging, and export.",
  email: "info@goldenpalmeraglobal.com",
  telephone: "+2349039303660",

  identifier: {
    "@type": "PropertyValue",
    propertyID: "Corporate Affairs Commission Registration Number",
    value: "RC 9538830",
  },

  "image": GPG_LOGO,
  "logo": {
    "@type": "ImageObject",
    "url": GPG_LOGO,
  },

  address: {
    "@type": "PostalAddress",
    addressLocality: "Port Harcourt",
    addressRegion: "Rivers State",
    addressCountry: "NG",
  },

  sameAs: [
    "https://www.facebook.com/goldenpalmeraglobal",
    "https://www.instagram.com/goldenpalmeraglobal/",
    "https://www.linkedin.com/company/golden-palmera-global/",
    "https://twitter.com/goldenpalmeraglobal",
    "https://www.tiktok.com/@goldenpalmeraglobal",
  ],

  contactPoint: {
    "@type": "ContactPoint",
    contactType: "Business enquiries",
    telephone: "+2349039303660",
    email: "info@goldenpalmeraglobal.com",
    url: "https://wa.me/2349039303660",
    availableLanguage: ["English"],
  },

  knowsAbout: [
    "Agricultural commodities",
    "Agricultural sourcing",
    "Commodity aggregation",
    "Agricultural processing",
    "Quality control",
    "Commodity packaging",
    "Agricultural exports",
    "International agricultural trade",
    "Trade documentation",
    "Export logistics",
    "African agricultural markets",
  ],

  areaServed: [
    {
      "@type": "Country",
      name: "Nigeria",
    },
    {
      "@type": "Place",
      name: "International markets",
    },
  ],
};

export const websiteJsonLd = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: "Golden Palmera Global",
  alternateName: "GPG",
  publisher: {
    "@id": ORGANIZATION_ID,
  },
  inLanguage: "en-NG",
};

export function createHomeJsonLd(heroImageUrl?: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...organizationJsonLd,
        ...(heroImageUrl ? { image: heroImageUrl } : {}),
      },
      websiteJsonLd,
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: "Golden Palmera Global | Agricultural Commodities & Global Trade",
        description:
          "Discover Golden Palmera Global, an African agribusiness connecting agricultural commodities with local and international markets.",
        primaryImageOfPage: heroImageUrl
          ? {
              "@type": "ImageObject",
              url: heroImageUrl,
            }
          : undefined,
        isPartOf: {
          "@id": WEBSITE_ID,
        },
        about: {
          "@id": ORGANIZATION_ID,
        },
        inLanguage: "en-NG",
      },
    ],
  };
}

export const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${SITE_URL}/about#webpage`,
  url: `${SITE_URL}/about`,
  name: "About Golden Palmera Global",
  description:
    "Learn about Golden Palmera Global, its approach to agricultural sourcing, quality, relationships, and global trade.",
  about: {
    "@id": ORGANIZATION_ID,
  },
  isPartOf: {
    "@id": WEBSITE_ID,
  },
  inLanguage: "en-NG",
};

export const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  "@id": `${SITE_URL}/contact#webpage`,
  url: `${SITE_URL}/contact`,
  name: "Contact Golden Palmera Global",
  description:
    "Contact Golden Palmera Global for agricultural sourcing, commodity supply, export enquiries, and business partnerships.",
  mainEntity: {
    "@id": ORGANIZATION_ID,
  },
  isPartOf: {
    "@id": WEBSITE_ID,
  },
  inLanguage: "en-NG",
};