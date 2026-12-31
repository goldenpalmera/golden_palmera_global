import { NextResponse } from "next/server";
import { getSanityClient } from "@/sanity/lib/client";

export const dynamic = "force-dynamic";

export const revalidate = 60;

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;

    const term = (params.get("query") ?? "")
      .trim()
      .replace(/[?*]/g, " ")
      .slice(0, 100);

    const category = (params.get("category") ?? "")
      .trim();

    const limit = Math.min(
      Math.max(Number(params.get("limit") ?? 10), 1),
      20
    );

    const allowedCategories = [
      "agricultural-commodity",
      "processed-product",
      "oil-derivatives",
      "other",
    ];

    if (
      category &&
      !allowedCategories.includes(category)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid product category." },
        { status: 400 }
      );
    }

    const pattern = `*${term}*`;

    const query = `
      *[
        _type == "product"
        && active == true
        && defined(slug.current)
        && (
          $term == ""
          || name match $pattern
          || botanicalName match $pattern
          || category match $pattern
          || shortDescription match $pattern
        )
        && (
          $category == ""
          || category == $category
        )
      ]
      | order(order asc, name asc) {
        _id,
        name,
        "slug": slug.current,
        botanicalName,
        category,
        shortDescription,
        origin,
        minimumOrder,
        availability,
        grade,
        forms,
        packaging,
        applications,
        "imageUrl": image.asset->url
      }
    `;

    const client = getSanityClient();

    const results = await client.fetch(
      query,
      {
        term,
        pattern,
        category,
      },
      { next: { revalidate: 60 } }
    );

    const products = results.slice(0, limit).map(
      (product: {
        slug: string;
        [key: string]: unknown;
      }) => ({
        ...product,
        url: `https://goldenpalmeraglobal.com/products/${product.slug}`,
      })
    );

    return NextResponse.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("[WebMCP] Product search failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Product search is temporarily unavailable.",
      },
      { status: 503 }
    );
  }
}
