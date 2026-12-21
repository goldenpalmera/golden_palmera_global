import { NextResponse } from "next/server";
import { markdownPages } from "@/lib/markdown/content";

interface RouteContext {
  params: Promise<{
    slug: string[];
  }>;
}

export async function GET(
  _request: Request,
  context: RouteContext,
) {
  const { slug } = await context.params;
  const page = slug.join("/");

  const markdown = markdownPages[page];

  if (!markdown) {
    return new NextResponse("Markdown page not found.", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
