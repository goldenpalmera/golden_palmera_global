import { ORGANIZATION_ID } from "./structured-data";
import type { Product } from "@/content/products/types";

const SITE_URL = "https://goldenpalmeraglobal.com";

export function createProductJsonLd(product: Product) {
  const productUrl = `${SITE_URL}/products/${product.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    botanicalName: product.botanicalName,

    ...(product.description && {
      description: product.description,
    }),

    ...(product.image && {
      image: product.image,
    }),

    url: productUrl,

    ...(product.category && {
      category: product.category,
    }),

    brand: {
      "@type": "Brand",
      name: "Golden Palmera Global",
    },

    manufacturer: {
      "@id": ORGANIZATION_ID,
    },
  };
}
