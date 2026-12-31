const aiCatalog = {
  specVersion: "0.9",

  entries: [
    {
      identifier: "urn:air:goldenpalmeraglobal.com:mcp:gpg",
      type: "application/mcp-server-card+json",
      url: "https://goldenpalmeraglobal.com/mcp/server-card",
    },
  ],
};

export const dynamic = "force-static";

const headers = {
  "Content-Type": "application/ai-catalog+json; charset=utf-8",
  "Cache-Control": "public, max-age=300, s-maxage=3600",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Accept, Content-Type",
};

export async function GET() {
  return new Response(JSON.stringify(aiCatalog, null, 2), {
    status: 200,
    headers,
  });
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers,
  });
}