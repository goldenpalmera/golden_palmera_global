import {
  normalizePortableText,
  normalizeSanityImage,
  normalizeSanityImages,
  portableTextToPlainText,
} from "./normalize-sanity";

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is string =>
      typeof item === "string" && item.trim().length > 0,
  );
}

function normalizeSeo(value: unknown) {
  if (!isRecord(value)) return null;

  const ogImage = normalizeSanityImage(value.ogImage);

  return {
    metaTitle: value.metaTitle ?? null,
    metaDescription: value.metaDescription ?? null,
    keywords: cleanStringArray(value.keywords),
    noIndex: value.noIndex ?? false,
    canonicalUrl: value.canonicalUrl ?? null,
    ogImage,
  };
}

/**
 * Product list response.
 * Keeps the fields returned by PRODUCTS_QUERY and removes Sanity internals.
 */
export function normalizeProductSummary(value: unknown) {
  if (!isRecord(value)) return null;

  return {
    name: value.name ?? null,
    slug: value.slug ?? null,
    botanicalName: value.botanicalName ?? null,
    category: value.category ?? null,
    shortDescription: value.shortDescription ?? null,
    image: normalizeSanityImage(value.image),
    origin: value.origin ?? null,
    forms: cleanStringArray(value.forms),
    packaging: cleanStringArray(value.packaging),
    applications: cleanStringArray(value.applications),
    featured: value.featured ?? false,
  };
}

/**
 * Product detail response.
 * Includes all public product facts and readable Portable Text.
 */
export function normalizeProductDetail(value: unknown) {
  if (!isRecord(value)) return null;

  return {
    ...normalizeProductSummary(value),
    description: normalizePortableText(value.description),
    gallery: normalizeSanityImages(value.gallery),
    processing: value.processing ?? null,
    grade: value.grade ?? null,
    minimumOrder: value.minimumOrder ?? null,
    availability: value.availability ?? null,
    certifications: cleanStringArray(value.certifications),
  };
}

/**
 * Service list response.
 * Keeps the fields returned by SERVICES_QUERY.
 */
export function normalizeServiceSummary(value: unknown) {
  if (!isRecord(value)) return null;

  return {
    title: value.title ?? null,
    number: value.number ?? null,
    category: value.category ?? null,
    slug: value.slug ?? null,
    shortDescription: value.shortDescription ?? null,
    items: cleanStringArray(value.items),
    coverImage: normalizeSanityImage(value.coverImage),
    featured: value.featured ?? false,
    order: value.order ?? null,
  };
}

/**
 * Service detail response.
 * Preserves Portable Text, service items, cover image, and public SEO fields.
 */
export function normalizeServiceDetail(value: unknown) {
  if (!isRecord(value)) return null;

  return {
    ...normalizeServiceSummary(value),
    description: normalizePortableText(value.description),
    seo: normalizeSeo(value.seo),
  };
}

/**
 * Normalizes a supply chain step from Sanity data.
 * @param value data from Sanity representing a supply chain step.
 * @returns The normalized supply chain step or null if invalid.
 */
export function normalizeSupplyChainStep(value: unknown) {
  if (!isRecord(value)) return null;

  return {
    number: value.number ?? null,
    title: value.title ?? null,
    description: value.description ?? null,
    order: value.order ?? null,
  };
}

/**
 * Optional helper for consumers that need a plain-text description.
 */
export { portableTextToPlainText };
