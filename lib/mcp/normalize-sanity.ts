type UnknownRecord = Record<string, unknown>;

export type NormalizedImage = {
  url: string;
  alt: string | null;
};

export type NormalizedTextBlock = {
  type: "text";
  style: string;
  listItem: string | null;
  text: string;
};

export type NormalizedPortableTextImage = {
  type: "image";
  url: string | null;
  alt: string | null;
};

export type NormalizedPortableTextBlock =
  | NormalizedTextBlock
  | NormalizedPortableTextImage;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Converts a Sanity image projection into a public image representation.
 *
 * Expected GROQ shape:
 * {
 *   asset: { url: "https://..." },
 *   alt: "..."
 * }
 */
export function normalizeSanityImage(
  value: unknown,
): NormalizedImage | null {
  if (!isRecord(value)) return null;

  // Support both nested Sanity asset references and direct URL projections.
  const asset = isRecord(value.asset) ? value.asset : null;

  const url =
    nonEmptyString(value.url) ??
    nonEmptyString(asset?.url);

  if (!url) return null;

  return {
    url,
    alt: nonEmptyString(value.alt),
  };
}

/**
 * Normalizes an array of Sanity images, dropping entries without a usable URL.
 */
export function normalizeSanityImages(value: unknown): NormalizedImage[] {
  if (!Array.isArray(value)) return [];

  return value
    .map(normalizeSanityImage)
    .filter((image): image is NormalizedImage => image !== null);
}

/**
 * Converts Sanity Portable Text into a readable, structured representation.
 *
 * Text blocks retain their style and list metadata.
 * Image blocks retain their URL and alt text.
 * Empty text blocks and unsupported objects are omitted.
 */
export function normalizePortableText(
  value: unknown,
): NormalizedPortableTextBlock[] {
  if (!Array.isArray(value)) return [];

  const normalized: NormalizedPortableTextBlock[] = [];

  for (const item of value) {
    if (!isRecord(item)) continue;

    if (item._type === "block") {
      const children = Array.isArray(item.children) ? item.children : [];

      const text = children
        .filter(isRecord)
        .filter((child) => child._type === "span")
        .map((child) => typeof child.text === "string" ? child.text : "")
        .join("")
        .trim();

      if (!text) continue;

      normalized.push({
        type: "text",
        style: nonEmptyString(item.style) ?? "normal",
        listItem: nonEmptyString(item.listItem),
        text,
      });

      continue;
    }

    if (item._type === "image") {
      const image = normalizeSanityImage(item);

      normalized.push({
        type: "image",
        url: image?.url ?? null,
        alt: image?.alt ?? null,
      });
    }
  }

  return normalized;
}

/**
 * Converts a Portable Text value to plain text.
 * Useful for short descriptions and contexts that cannot display rich blocks.
 */
export function portableTextToPlainText(value: unknown): string {
  return normalizePortableText(value)
    .filter(
      (block): block is NormalizedTextBlock => block.type === "text",
    )
    .map((block) => block.text)
    .join("\n\n");
}
