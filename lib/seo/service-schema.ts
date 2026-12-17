import { ORGANIZATION_ID } from "./structured-data";
import type { ServicePageData } from "@/content/services/types";

const SITE_URL = "https://goldenpalmeraglobal.com";

export function createServiceJsonLd(service: ServicePageData) {
  const serviceUrl = `${SITE_URL}/services/${service.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${serviceUrl}#service`,
    name: service.title,

    ...(service.description && {
      description: service.description,
    }),

    ...(service.coverImage && {
      image: service.coverImage,
    }),

    url: serviceUrl,

    provider: {
      "@id": ORGANIZATION_ID,
    },

    areaServed: {
      "@type": "Country",
      name: "Nigeria",
    },

    ...(service.category && {
      serviceType: service.category,
    }),
  };
}
