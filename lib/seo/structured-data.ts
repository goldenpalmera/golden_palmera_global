
export const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://goldenpalmeraglobal.com/#organization",
      "name": "Golden Palmera Global",
      "alternateName": "GPG",
      "url": "https://goldenpalmeraglobal.com/",
      "description":
        "Golden Palmera Global is an African agribusiness and agricultural commodities company connecting quality agricultural products with local and international markets through sourcing, aggregation, quality control, processing, packaging, and export.",
      "email": "info@goldenpalmeraglobal.com",
      "telephone": "+2349039303660",
      "identifier": {
        "@type": "PropertyValue",
        "propertyID": "Corporate Affairs Commission Registration Number",
        "value": "RC 9538830"
      },
      "sameAs": [
        "https://www.facebook.com/goldenpalmeraglobal",
        "https://www.instagram.com/goldenpalmeraglobal/",
        "https://www.linkedin.com/company/golden-palmera-global/",
        "https://twitter.com/goldenpalmeraglobal",
        "https://www.tiktok.com/@goldenpalmeraglobal"
      ],
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "Business enquiries",
        "telephone": "+2349039303660",
        "email": "info@goldenpalmeraglobal.com",
        "url": "https://wa.me/2349039303660",
        "availableLanguage": ["English"]
      },
      "knowsAbout": [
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
        "African agricultural markets"
      ],
      "areaServed": [
        {
          "@type": "Country",
          "name": "Nigeria"
        },
        {
          "@type": "Place",
          "name": "International markets"
        }
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://goldenpalmeraglobal.com/#website",
      "url": "https://goldenpalmeraglobal.com/",
      "name": "Golden Palmera Global",
      "alternateName": "GPG",
      "publisher": {
        "@id": "https://goldenpalmeraglobal.com/#organization"
      },
      "inLanguage": "en-NG"
    },
    {
      "@type": "WebPage",
      "@id": "https://goldenpalmeraglobal.com/#webpage",
      "url": "https://goldenpalmeraglobal.com/",
      "name": "Golden Palmera Global | Agricultural Commodities & Global Trade",
      "description":
        "Discover Golden Palmera Global, an African agribusiness connecting agricultural commodities with local and international markets.",
      "isPartOf": {
        "@id": "https://goldenpalmeraglobal.com/#website"
      },
      "about": {
        "@id": "https://goldenpalmeraglobal.com/#organization"
      },
      "inLanguage": "en-NG"
    }
  ]
};
