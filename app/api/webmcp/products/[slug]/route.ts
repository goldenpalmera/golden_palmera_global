import { NextResponse } from "next/server";
import { getSanityClient } from "@/sanity/lib/client";

export const revalidate = 60;

function portableTextToString(blocks: unknown): string {
  if (!Array.isArray(blocks)) return "";

  return blocks
    .map((block) => {
      if (!block || typeof block !== "object") return "";

      const children = (block as {
        children?: Array<{ text?: string }>;
      }).children;

      return children
        ?.map((child) => child.text ?? "")
        .join("") ?? "";
    })
    .filter(Boolean)
    .join("\n\n");
}

export async function GET(
  _request: Request,
  context: {
    params: Promise<{ slug: string }>;
  }
) {
  try {
    const { slug } = await context.params;

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return NextResponse.json(
        { success: false, message: "Invalid product slug." },
        { status: 400 }
      );
    }

    const client = getSanityClient();

    const product = await client.fetch(
      `*[
        _type == "product"
        && slug.current == $slug
        && active == true
      ][0] {
        _id,
        name,
        "slug": slug.current,
        botanicalName,
        category,
        shortDescription,
        description,
        origin,
        processing,
        grade,
        minimumOrder,
        availability,
        certifications,
        forms,
        packaging,
        applications,
        featured,
        "imageUrl": image.asset->url
      }`,
      { slug },
      { next: { revalidate: 60 } }
    );

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product: {
        ...product,
        description: portableTextToString(
          product.description
        ),
        url: `https://goldenpalmeraglobal.com/products/${product.slug}`,
      },
    });
  } catch (error) {
    console.error("[WebMCP] Product details failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Product information is temporarily unavailable.",
      },
      { status: 503 }
    );
  }
}
