import { NextResponse } from "next/server";
import { getSanityClient } from "@/sanity/lib/client";

export const dynamic = "force-dynamic";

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

export async function GET(request: Request) {
  try {
    const slug = new URL(request.url).searchParams.get("slug");

    const client = getSanityClient();

    const query = slug
      ? `*[
          _type == "service"
          && active == true
          && slug.current == $slug
        ][0] {
          _id,
          title,
          "slug": slug.current,
          number,
          category,
          shortDescription,
          description,
          items,
          featured
        }`
      : `*[
          _type == "service"
          && active == true
          && defined(slug.current)
        ]
        | order(order asc, number asc) {
          _id,
          title,
          "slug": slug.current,
          number,
          category,
          shortDescription,
          description,
          items,
          featured
        }`;

    const result = await client.fetch(
      query,
      slug ? { slug } : {},
      { next: { revalidate: 60 } }
    );

    if (slug && !result) {
      return NextResponse.json(
        { success: false, message: "Service not found." },
        { status: 404 }
      );
    }

    const services = (
      Array.isArray(result) ? result : result ? [result] : []
    ).map((service) => ({
      ...service,
      description: portableTextToString(
        service.description
      ),
      url: `https://goldenpalmeraglobal.com/services/${service.slug}`,
    }));

    return NextResponse.json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    console.error("[WebMCP] Service retrieval failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Service information is temporarily unavailable.",
      },
      { status: 503 }
    );
  }
}
