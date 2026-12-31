import { isIP } from "node:net";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const MAX_BODY_BYTES = 128 * 1024;

const allowedHosts = new Set(
  (process.env.MCP_ALLOWED_HOSTS ??
    "goldenpalmeraglobal.com,www.goldenpalmeraglobal.com")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean),
);

const allowedOrigins = new Set(
  (process.env.MCP_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const redis =
  redisUrl && redisToken
    ? new Redis({ url: redisUrl, token: redisToken })
    : null;

const perMinuteLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(60, "1 m"),
      prefix: "gpg:mcp:minute",
      analytics: false,
    })
  : null;

const perHourLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(500, "1 h"),
      prefix: "gpg:mcp:hour",
      analytics: false,
    })
  : null;

function jsonError(message: string, status: number): Response {
  return Response.json(
    { error: message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}

function getAllowedOrigin(request: Request): string | null {
  const origin = request.headers.get("origin");

  if (!origin) return null;

  if (origin === "null") return null;

  try {
    const parsed = new URL(origin);

    if (
      parsed.protocol !== "https:" &&
      !(process.env.NODE_ENV !== "production" &&
        parsed.protocol === "http:")
    ) {
      return null;
    }

    return allowedOrigins.has(origin) ? origin : null;
  } catch {
    return null;
  }
}

function validateHost(request: Request): boolean {
  const hostHeader = request.headers.get("host");

  if (!hostHeader) return false;

  try {
    const host = new URL(`https://${hostHeader}`).hostname.toLowerCase();
    const requestHost = new URL(request.url).hostname.toLowerCase();

    const developmentHosts =
      process.env.NODE_ENV !== "production"
        ? new Set(["localhost", "127.0.0.1"])
        : new Set<string>();

    return (
      (allowedHosts.has(host) || developmentHosts.has(host)) &&
      (allowedHosts.has(requestHost) ||
        developmentHosts.has(requestHost)) &&
      host === requestHost
    );
  } catch {
    return false;
  }
}

function getClientIdentifier(request: Request): string {
  // Configure this header only after verifying that Hostinger's
  // trusted reverse proxy sets or overwrites it.
  const headerName = (
    process.env.MCP_CLIENT_IP_HEADER?.toLowerCase() ?? "x-real-ip"
  ).toLowerCase();

  if (!headerName) {
    throw new Error(
      "MCP_CLIENT_IP_HEADER environment variable is not set.",
    );
  }

  const value = request.headers.get(headerName)?.trim();

  if (value && isIP(value)) {
    return value;
  }

  // Safe fallback: all unidentified requests share one bucket.
  // This is less precise but cannot be bypassed by inventing IPs.
  return "unknown-client";
}

async function checkRateLimit(
  request: Request,
): Promise<Response | null> {
  if (!perMinuteLimiter || !perHourLimiter) {
    if (process.env.NODE_ENV === "production") {
      console.error("[mcp-security] Rate limiter is not configured.");
      return jsonError("Service temporarily unavailable.", 503);
    }

    return null;
  }

  try {
    const identifier = getClientIdentifier(request);

    const [minute, hour] = await Promise.all([
      perMinuteLimiter.limit(identifier),
      perHourLimiter.limit(identifier),
    ]);

    if (!minute.success || !hour.success) {
      const reset = Math.max(minute.reset, hour.reset);
      const retryAfter = Math.max(
        1,
        Math.ceil((reset - Date.now()) / 1000),
      );

      return new Response(
        JSON.stringify({ error: "Too many requests." }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
            "Retry-After": String(retryAfter),
          },
        },
      );
    }

    return null;
  } catch {
    console.error("[mcp-security] Rate limiter request failed.");
    return jsonError("Service temporarily unavailable.", 503);
  }
}

async function readBoundedBody(
  request: Request,
): Promise<Uint8Array | Response> {
  const contentLength = request.headers.get("content-length");

  if (contentLength !== null) {
    const length = Number(contentLength);

    if (!Number.isSafeInteger(length) || length < 0) {
      return jsonError("Invalid Content-Length.", 400);
    }

    if (length > MAX_BODY_BYTES) {
      return jsonError("Request body too large.", 413);
    }
  }

  if (!request.body) {
    return new Uint8Array();
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      total += value.byteLength;

      if (total > MAX_BODY_BYTES) {
        await reader.cancel();
        return jsonError("Request body too large.", 413);
      }

      chunks.push(value);
    }
  } catch {
    await reader.cancel().catch(() => undefined);
    return jsonError("Unable to read request body.", 400);
  }

  const body = new Uint8Array(total);
  let offset = 0;

  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return body;
}

function addCorsHeaders(
  response: Response,
  origin: string | null,
): Response {
  const headers = new Headers(response.headers);

  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.append("Vary", "Origin");

  if (origin) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set(
      "Access-Control-Expose-Headers",
      "Mcp-Session-Id, Mcp-Protocol-Version",
    );
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function secureMcpRequest(
  request: Request,
  handler: (request: Request) => Promise<Response>,
): Promise<Response> {
  if (!validateHost(request)) {
    return jsonError("Invalid host.", 403);
  }

  const suppliedOrigin = request.headers.get("origin");
  const origin = getAllowedOrigin(request);

  if (suppliedOrigin && !origin) {
    return jsonError("Origin not allowed.", 403);
  }

  if (request.method === "OPTIONS") {
    if (!origin) {
      return jsonError("CORS preflight origin required.", 403);
    }

    return addCorsHeaders(
      new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers":
            "Content-Type, Accept, Authorization, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-Id",
          "Access-Control-Max-Age": "600",
        },
      }),
      origin,
    );
  }

  if (request.method !== "GET" && request.method !== "POST") {
    return jsonError("Method not allowed.", 405);
  }

  const rateLimitResponse = await checkRateLimit(request);

  if (rateLimitResponse) {
    return addCorsHeaders(rateLimitResponse, origin);
  }

  let forwardedRequest = request;

  if (request.method === "POST") {
    const body = await readBoundedBody(request);

    if (body instanceof Response) {
      return addCorsHeaders(body, origin);
    }

    forwardedRequest = new Request(request.url, {
      method: request.method,
      headers: request.headers,
      body: (() => {
        const buffer = new ArrayBuffer(body.byteLength);
        new Uint8Array(buffer).set(body);
        return buffer;
      })(),
      signal: request.signal,
    });
  }

  try {
    const response = await handler(forwardedRequest);
    return addCorsHeaders(response, origin);
  } catch {
    console.error("[mcp-security] MCP handler failed.");
    return addCorsHeaders(
      jsonError("MCP request could not be processed.", 500),
      origin,
    );
  }
}
