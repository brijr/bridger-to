import {
  abs,
  API_VERSION,
  CONTENT_SIGNAL,
  linkHeaderValue,
  paths,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

const CORS_METHODS = "GET, HEAD, POST, OPTIONS";
const CORS_HEADERS =
  "Accept, Content-Type, Authorization, API-Version, MCP-Protocol-Version";

export const RATE_LIMIT_QUOTA = 120;
export const RATE_LIMIT_WINDOW_SECONDS = 60;

export function estimateMarkdownTokens(markdown: string): number {
  return Math.max(1, Math.ceil(markdown.length / 4));
}

export function discoveryHeaders(
  contentType: string,
  extra?: HeadersInit,
): Headers {
  const headers = new Headers(extra);
  headers.set("Content-Type", contentType);
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Methods", CORS_METHODS);
  headers.set("Access-Control-Allow-Headers", CORS_HEADERS);
  if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", "public, max-age=300");
  }
  headers.set("Content-Signal", CONTENT_SIGNAL);
  if (!headers.has("Link")) {
    headers.set("Link", linkHeaderValue());
  }
  return headers;
}

export function apiHeaders(
  contentType = "application/json; charset=utf-8",
  extra?: HeadersInit,
): Headers {
  const headers = discoveryHeaders(contentType, extra);
  const remaining = RATE_LIMIT_QUOTA - 1;
  headers.set("API-Version", API_VERSION);
  headers.set("RateLimit-Limit", String(RATE_LIMIT_QUOTA));
  headers.set("RateLimit-Remaining", String(remaining));
  headers.set("RateLimit-Reset", String(RATE_LIMIT_WINDOW_SECONDS));
  headers.set(
    "RateLimit-Policy",
    `${RATE_LIMIT_QUOTA};w=${RATE_LIMIT_WINDOW_SECONDS}`,
  );
  headers.set(
    "RateLimit",
    `limit=${RATE_LIMIT_QUOTA}, remaining=${remaining}, reset=${RATE_LIMIT_WINDOW_SECONDS}`,
  );
  headers.set(
    "Access-Control-Expose-Headers",
    "API-Version, RateLimit, RateLimit-Policy, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, Retry-After, Deprecation, Sunset",
  );
  return headers;
}

export function jsonResponse(
  data: unknown,
  contentType = "application/json; charset=utf-8",
  status = 200,
): Response {
  return new Response(`${JSON.stringify(data, null, 2)}\n`, {
    status,
    headers: discoveryHeaders(contentType),
  });
}

export function apiJsonResponse(
  data: unknown,
  status = 200,
  extra?: HeadersInit,
): Response {
  return new Response(`${JSON.stringify(data, null, 2)}\n`, {
    status,
    headers: apiHeaders("application/json; charset=utf-8", extra),
  });
}

export interface ProblemDetailsInput {
  status: number;
  code: string;
  title: string;
  detail: string;
  instance?: string;
  retryAfter?: number;
}

export function problemResponse(input: ProblemDetailsInput): Response {
  const headers = apiHeaders("application/problem+json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  if (typeof input.retryAfter === "number") {
    headers.set("Retry-After", String(input.retryAfter));
  }

  const body = {
    type: `${abs(paths.docsApi)}#error-${input.code}`,
    title: input.title,
    status: input.status,
    code: input.code,
    detail: input.detail,
    error: input.detail,
    ...(input.instance ? { instance: input.instance } : {}),
  };

  return new Response(`${JSON.stringify(body, null, 2)}\n`, {
    status: input.status,
    headers,
  });
}

export function textResponse(
  body: string,
  contentType: string,
  status = 200,
): Response {
  const headers = discoveryHeaders(contentType);
  if (contentType.includes("markdown")) {
    headers.set("x-markdown-tokens", String(estimateMarkdownTokens(body)));
    headers.set("Vary", "Accept");
  }
  if (status >= 400) {
    headers.set("Cache-Control", "no-store");
  }
  return new Response(body, { status, headers });
}

export function markdownNotFoundResponse(requestedPath: string): Response {
  const safePath = requestedPath.replace(/[\r\n`]/g, "");
  const body = `# 404 — Page Not Found

The requested path \`${safePath}\` does not exist on ${SITE_NAME}'s website (${SITE_URL}).

## Helpful Links

- [Home](${abs(paths.home)})
- [llms.txt](${abs(paths.llms)}) — overview for AI agents
- [Developer Portal](${abs(paths.developers)}) — REST API, MCP server, and sandbox
- [API Documentation](${abs(paths.docsApi)}) — Markdown API reference
- [OpenAPI Spec](${abs(paths.openapi)}) — machine-readable REST schema
- [Sitemap](${abs(paths.sitemap)}) — index of all pages
- [Posts](${abs(paths.posts)}) — published essays
`;

  return textResponse(body, "text/markdown; charset=utf-8", 404);
}

export function headResponse(contentType: string): Response {
  return new Response(null, {
    status: 200,
    headers: discoveryHeaders(contentType),
  });
}

export function optionsResponse(): Response {
  return new Response(null, {
    status: 204,
    headers: apiHeaders("text/plain; charset=utf-8"),
  });
}

export function notFoundResponse(
  message = "The requested resource was not found.",
  instance?: string,
): Response {
  return problemResponse({
    status: 404,
    code: "not_found",
    title: "Not Found",
    detail: message,
    instance,
  });
}
