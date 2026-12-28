const serverCard = {
  $schema:
    "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",

  name: "com.goldenpalmeraglobal/gpg",
  version: "1.0.0",

  title: "Golden Palmera Global",

  description:
    "Discover African agricultural commodities and global trade services.",

  websiteUrl: "https://goldenpalmeraglobal.com",

  repository: {
    url: "https://github.com/goldenpalmera/golden_palmera_global",
    source: "github",
  },

  remotes: [
    {
      type: "streamable-http",
      url: "https://goldenpalmeraglobal.com/mcp",
      supportedProtocolVersions: ["2026-07-28"],
    },
  ],
};

export const dynamic = "force-static";

const headers = {
  "Content-Type": "application/mcp-server-card+json; charset=utf-8",
  "Cache-Control": "public, max-age=300, s-maxage=3600",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Accept, Content-Type",
};

export async function GET() {
  return new Response(JSON.stringify(serverCard, null, 2), {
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