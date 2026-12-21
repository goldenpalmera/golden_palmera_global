"use client";

import { useWebMCP } from "use-webmcp-tool";

async function apiRequest(
  url: string,
  signal: AbortSignal,
  method: "GET" | "POST" = "GET",
  body?: Record<string, unknown>
) {
  try {
    const response = await fetch(url, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      signal,
      headers: {
        Accept: "application/json",
        ...(method === "POST"
          ? { "Content-Type": "application/json" }
          : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message:
          result.message ?? "The request could not be completed.",
        fields: result.fields,
      };
    }

    return result;
  } catch (error) {
    if (signal.aborted) {
      return {
        success: false,
        message: "The request was cancelled.",
      };
    }

    console.error("[WebMCP] API request failed:", error);

    return {
      success: false,
      message: "The service is temporarily unavailable.",
    };
  }
}

export default function WebMCPProvider() {
  // 1. Company information
  useWebMCP({
    name: "get_gpg_company_information",
    description:
      "Returns public information about Golden Palmera Global, its agricultural commodities business, operations and capabilities.",
    inputSchema: {
      type: "object",
      properties: {},
    },
    annotations: { readOnlyHint: true },
    execute: () => ({
      company: "Golden Palmera Global",
      website: "https://goldenpalmeraglobal.com",
      description:
        "An African agribusiness and agricultural commodities company connecting quality agricultural products with local and international markets.",
      tagline: "From African farms to global markets.",
      values: ["Quality", "Reliability", "Transparency"],
      operatingProcess: [
        "Sourcing",
        "Aggregation",
        "Quality Control",
        "Processing",
        "Packaging",
        "Documentation",
        "Logistics",
        "Export",
      ],
    }),
  });

  // 2. Contact information
  useWebMCP({
    name: "get_gpg_contact_information",
    description:
      "Returns official Golden Palmera Global contact information.",
    inputSchema: {
      type: "object",
      properties: {},
    },
    annotations: { readOnlyHint: true },
    execute: () => ({
      email: "info@goldenpalmeraglobal.com",
      whatsapp: "https://wa.me/2349039303660",
      contactPage:
        "https://goldenpalmeraglobal.com/contact",
    }),
  });

  // 3. Search agricultural products
  useWebMCP({
    name: "search_gpg_products",
    description:
      "Search Golden Palmera Global's published agricultural commodities catalogue. Search by product name, botanical name, category or description. Only currently active products are returned.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description:
            "Product name, commodity, botanical name or search phrase.",
        },
        category: {
          type: "string",
          enum: [
            "agricultural-commodity",
            "processed-product",
            "oil-derivatives",
            "other",
          ],
          description: "Optional product category filter.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 20,
          description: "Maximum number of products to return.",
        },
      },
    },
    annotations: { readOnlyHint: true },
    execute: async (input, { signal }) => {
      const query =
        typeof input.query === "string"
          ? input.query.trim()
          : "";

      const category =
        typeof input.category === "string"
          ? input.category
          : "";

      const limit =
        typeof input.limit === "number"
          ? input.limit
          : 10;

      const params = new URLSearchParams();

      if (query) params.set("query", query);
      if (category) params.set("category", category);

      params.set(
        "limit",
        String(Math.min(Math.max(limit, 1), 20))
      );

      return apiRequest(
        `/api/webmcp/products?${params.toString()}`,
        signal
      );
    },
  });

  // 4. Product specifications
  useWebMCP({
    name: "get_gpg_product_details",
    description:
      "Retrieves the published specifications of an active Golden Palmera Global product, including origin, processing, grade, availability, minimum order, packaging and applications. Requires the product slug returned by search_gpg_products.",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: "The exact product slug.",
        },
      },
      required: ["slug"],
    },
    annotations: { readOnlyHint: true },
    execute: async (input, { signal }) => {
      const slug =
        typeof input.slug === "string"
          ? input.slug.trim()
          : "";

      if (!slug) {
        return {
          success: false,
          message: "A valid product slug is required.",
        };
      }

      return apiRequest(
        `/api/webmcp/products/${encodeURIComponent(slug)}`,
        signal
      );
    },
  });

  // 5. Services and capabilities
  useWebMCP({
    name: "get_gpg_services",
    description:
      "Explains Golden Palmera Global's agricultural sourcing, procurement, aggregation, quality control, processing, packaging, export documentation and logistics services. Can return all published services or one service by slug.",
    inputSchema: {
      type: "object",
      properties: {
        serviceSlug: {
          type: "string",
          description:
            "Optional service slug for retrieving one specific service.",
        },
      },
    },
    annotations: { readOnlyHint: true },
    execute: async (input, { signal }) => {
      const serviceSlug =
        typeof input.serviceSlug === "string"
          ? input.serviceSlug.trim()
          : "";

      const params = new URLSearchParams();

      if (serviceSlug) {
        params.set("slug", serviceSlug);
      }

      return apiRequest(
        `/api/webmcp/services?${params.toString()}`,
        signal
      );
    },
  });

  // 6. Business enquiries
  useWebMCP({
    name: "submit_gpg_enquiry",
    description:
      "Submits a business enquiry to Golden Palmera Global. Use for product quotations, export buyer enquiries or partnership opportunities. Obtain the user's explicit approval before submitting. Product enquiries require product, quantity and destination. Partnership enquiries require partnershipFocus.",
    inputSchema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: ["product", "partnership", "export_buyer"],
        },
        name: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        company: { type: "string" },
        country: { type: "string" },
        subject: { type: "string" },
        product: { type: "string" },
        quantity: { type: "string" },
        packaging: { type: "string" },
        destination: { type: "string" },
        organizationType: { type: "string" },
        market: { type: "string" },
        companyWebsite: { type: "string" },
        partnershipFocus: { type: "string" },
        message: { type: "string" },
      },
      required: ["type", "name", "email", "message"],
    },
    annotations: {
      readOnlyHint: false,
      consequentialHint: true,
    },
    execute: async (input, { signal }) => {
      return apiRequest(
        "/api/inquiry",
        signal,
        "POST",
        {
          ...input,
          website: "",
        }
      );
    },
  });

  // 7. Supplier enquiries
  useWebMCP({
    name: "request_supplier_information",
    description:
      "Submits a prospective supplier enquiry to Golden Palmera Global. Intended for farmers, cooperatives, aggregators, processors and commodity suppliers interested in supplying agricultural products. Obtain the user's explicit approval before submitting.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "Supplier's full name.",
        },
        email: {
          type: "string",
          description: "Supplier's business email.",
        },
        phone: {
          type: "string",
        },
        company: {
          type: "string",
        },
        companyWebsite: {
          type: "string",
        },
        country: {
          type: "string",
          description: "Country of commodity origin.",
        },
        commodity: {
          type: "string",
          description: "Agricultural commodity offered.",
        },
        supplyCapacity: {
          type: "string",
          description: "Estimated supply capacity and frequency.",
        },
        supplierCategory: {
          type: "string",
          description:
            "Farmer, cooperative, aggregator, processor or other supplier type.",
        },
        market: {
          type: "string",
          description: "Regions or markets served.",
        },
        message: {
          type: "string",
          description:
            "Additional information about the supply opportunity.",
        },
      },
      required: [
        "name",
        "email",
        "country",
        "commodity",
        "message",
      ],
    },
    annotations: {
      readOnlyHint: false,
      consequentialHint: true,
    },
    execute: async (input, { signal }) => {
      return apiRequest(
        "/api/inquiry",
        signal,
        "POST",
        {
          type: "supplier",
          name: input.name,
          email: input.email,
          phone: input.phone ?? "",
          company: input.company ?? "",
          companyWebsite: input.companyWebsite ?? "",
          country: input.country,
          product: input.commodity,
          quantity: input.supplyCapacity ?? "",
          organizationType: input.supplierCategory ?? "",
          market: input.market ?? "",
          subject: "Prospective Supplier Enquiry",
          message: input.message,
          website: "",
        }
      );
    },
  });

  return null;
}
