import { secureMcpRequest } from "@/lib/mcp/security";
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { getSanityClient } from "@/sanity/lib/client";
import { FOOTER_QUERY } from "@/sanity/lib/queries";
import { ABOUT_PAGE_QUERY } from "@/sanity/lib/queries/about/queries";
import {
  PRODUCTS_QUERY,
  PRODUCT_QUERY,
} from "@/sanity/lib/queries/products/queries";
import {
  SERVICES_QUERY,
  SERVICE_QUERY,
} from "@/sanity/lib/queries/services/queries";
import {
  normalizeProductSummary,
  normalizeProductDetail,
  normalizeServiceSummary,
  normalizeServiceDetail,
  normalizeSupplyChainStep,
} from "@/lib/mcp/normalize-business-content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const website = "https://goldenpalmeraglobal.com";

function jsonResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function errorResult(message: string) {
  return {
    isError: true,
    content: [{ type: "text" as const, text: message }],
  };
}

function isNotNull<T>(value: T | null): value is T {
  return value !== null;
}

const handler = createMcpHandler((server) => {
  // --------------------------------------------------
  // 1. Company profile
  // --------------------------------------------------
  server.registerTool(
    "gpg_company_profile",
    {
      title: "Golden Palmera Global Company Profile",
      description:
        "Retrieve the public company profile of Golden Palmera Global, " +
        "including its background, mission, values, location, contact " +
        "information and supply-chain approach.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        const client = getSanityClient();

        const [footer, about] = await Promise.all([
          client.fetch(FOOTER_QUERY),
          client.fetch(ABOUT_PAGE_QUERY),
        ]);

        return jsonResult({
          company: footer,
          about: about?.page ?? null,
          supplyChain: (  about?.supplyChain ?? [])
          .map(normalizeSupplyChainStep)
          .filter(isNotNull),
          website,
        });
      } catch {
        return errorResult(
          "Unable to retrieve the company profile at this time."
        );
      }
    }
  );

  // --------------------------------------------------
  // 2. Product catalogue
  // --------------------------------------------------
  server.registerTool(
    "gpg_list_products",
    {
      title: "List GPG Products",
      description:
        "List currently published agricultural commodities and " +
        "processed products offered by Golden Palmera Global.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        const products = await getSanityClient().fetch(PRODUCTS_QUERY);

        return jsonResult({
          website,
          products: ( products ?? [])
            .map(normalizeProductSummary)
            .filter(isNotNull),
        });
      } catch {
        return errorResult(
          "Unable to retrieve the product catalogue at this time."
        );
      }
    }
  );

  // --------------------------------------------------
  // 3. Individual product details
  // --------------------------------------------------
  server.registerTool(
    "gpg_get_product",
    {
      title: "Get GPG Product Details",
      description:
        "Retrieve detailed public information about a specific GPG " +
        "product. Supply its published URL slug.",
      inputSchema: z.object({
        slug: z.string().trim().min(1).max(120).describe(
          "The product's published URL slug."
        ),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async ({ slug }) => {
      try {
        const product = await getSanityClient().fetch(
          PRODUCT_QUERY,
          { slug }
        );

        if (!product) {
          return errorResult("The requested product was not found.");
        }

        const normalizedProduct = normalizeProductDetail(product);

        if (!normalizedProduct) {
          return errorResult("The requested product was not found.");
        }

        return jsonResult({
          website,
          product: normalizedProduct,
          productUrl: `${website}/products/${encodeURIComponent(slug)}`,
        });
      } catch {
        return errorResult(
          "Unable to retrieve the requested product."
        );
      }
    }
  );

  // --------------------------------------------------
  // 4. Services catalogue
  // --------------------------------------------------
  server.registerTool(
    "gpg_list_services",
    {
      title: "List GPG Services",
      description:
        "List the active services and operational capabilities " +
        "published by Golden Palmera Global.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        const services = await getSanityClient().fetch(SERVICES_QUERY);

        return jsonResult({
          website,
          services: ( services ?? [])
            .map(normalizeServiceSummary)
            .filter(isNotNull),
        });
      } catch {
        return errorResult(
          "Unable to retrieve the services catalogue at this time."
        );
      }
    }
  );

  // --------------------------------------------------
  // 5. Individual service details
  // --------------------------------------------------
  server.registerTool(
    "gpg_get_service",
    {
      title: "Get GPG Service Details",
      description:
        "Retrieve detailed public information about a specific GPG " +
        "service. Supply its published URL slug.",
      inputSchema: z.object({
        slug: z.string().trim().min(1).max(120).describe(
          "The service's published URL slug."
        ),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async ({ slug }) => {
      try {
        const service = await getSanityClient().fetch(
          SERVICE_QUERY,
          { slug }
        );

        if (!service) {
          return errorResult("The requested service was not found.");
        }

        const normalizedService = normalizeServiceDetail(service);

        if (!normalizedService) {
          return errorResult("The requested service was not found.");
        }

        return jsonResult({
          website,
          service: normalizedService,
          serviceUrl: `${website}/services/${encodeURIComponent(slug)}`,
        });
      } catch {
        return errorResult(
          "Unable to retrieve the requested service."
        );
      }
    }
  );
}, {
  serverInfo: {
    name: "Golden Palmera Global MCP",
    version: "1.0.0",
  },
});

export const GET = (request: Request) =>
  secureMcpRequest(request, handler);

export const POST = (request: Request) =>
  secureMcpRequest(request, handler);

export const OPTIONS = (request: Request) =>
  secureMcpRequest(request, handler);

