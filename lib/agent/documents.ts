import { createHash } from "node:crypto";

import { SKILL_DESCRIPTION, SKILL_MARKDOWN, SKILL_NAME } from "@/lib/agent/skill";
import {
  abs,
  API_VERSION,
  CONTACT_EMAIL,
  paths,
  SITE_NAME,
  SITE_URL,
  SITE_VERSION,
} from "@/lib/site";

function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function apiCatalog() {
  return {
    linkset: [
      {
        anchor: abs(paths.postsApiV1),
        "service-desc": [
          {
            href: abs(paths.openapi),
            type: "application/json",
          },
        ],
        "service-doc": [
          {
            href: abs(paths.docsApi),
            type: "text/markdown",
          },
          {
            href: abs(paths.developers),
            type: "text/html",
          },
        ],
        status: [
          {
            href: abs(paths.healthV1),
            type: "application/json",
          },
        ],
      },
      {
        anchor: abs(paths.subscribeV1),
        "service-desc": [
          {
            href: abs(paths.openapi),
            type: "application/json",
          },
        ],
        "service-doc": [
          {
            href: abs(paths.docsApi),
            type: "text/markdown",
          },
          {
            href: abs(paths.developers),
            type: "text/html",
          },
        ],
        status: [
          {
            href: abs(paths.healthV1),
            type: "application/json",
          },
        ],
      },
      {
        anchor: abs(paths.mcp),
        "service-desc": [
          {
            href: abs(paths.mcpCard),
            type: "application/json",
          },
        ],
        "service-doc": [
          {
            href: abs(paths.docsApi),
            type: "text/markdown",
          },
          {
            href: abs(paths.developers),
            type: "text/html",
          },
        ],
        status: [
          {
            href: abs(paths.healthV1),
            type: "application/json",
          },
        ],
      },
    ],
  };
}

export function mcpServerCard() {
  return {
    serverInfo: {
      name: SITE_NAME,
      version: SITE_VERSION,
    },
    description:
      "Public MCP server for Bridger Tower's writing, work, and contact information.",
    url: abs(paths.mcp),
    endpoint: abs(paths.mcp),
    documentation: abs(paths.developers),
    transport: {
      type: "streamable-http",
    },
    capabilities: {
      tools: true,
    },
  };
}

export function oauthProtectedResource() {
  return {
    resource: `${SITE_URL}/`,
    resource_name: SITE_NAME,
    authorization_servers: [SITE_URL],
    scopes_supported: ["read"],
    bearer_methods_supported: ["header"],
  };
}

export function oauthAuthorizationServer() {
  return {
    issuer: SITE_URL,
    authorization_endpoint: abs(paths.authorize),
    token_endpoint: abs(paths.token),
    revocation_endpoint: abs(paths.revoke),
    jwks_uri: abs(paths.jwks),
    registration_endpoint: abs(paths.identity),
    grant_types_supported: [
      "urn:ietf:params:oauth:grant-type:jwt-bearer",
    ],
    response_types_supported: ["token"],
    token_endpoint_auth_methods_supported: ["none"],
    scopes_supported: ["read"],
    code_challenge_methods_supported: ["S256"],
    agent_auth: {
      skill: abs(paths.authMd),
      register_uri: abs(paths.identity),
      identity_endpoint: abs(paths.identity),
      claim_endpoint: abs(paths.claim),
      identity_types_supported: ["anonymous"],
      anonymous: {
        credential_types_supported: ["opaque"],
        claim_uri: abs(paths.claim),
      },
    },
  };
}

export function openidConfiguration() {
  return {
    ...oauthAuthorizationServer(),
    userinfo_endpoint: abs(paths.healthV1),
    subject_types_supported: ["public"],
    id_token_signing_alg_values_supported: ["none"],
  };
}

export function jwks() {
  return { keys: [] as unknown[] };
}

export function agentSkillsIndex() {
  return {
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [
      {
        name: SKILL_NAME,
        type: "skill-md",
        description: SKILL_DESCRIPTION,
        url: abs(paths.skill),
        digest: `sha256:${sha256Hex(SKILL_MARKDOWN)}`,
      },
    ],
  };
}

export function aiCatalog() {
  return {
    specVersion: "1.0",
    host: {
      displayName: SITE_NAME,
      identifier: "did:web:bridger.to",
    },
    entries: [
      {
        identifier: "urn:air:bridger.to:server:site",
        displayName: "Bridger Tower MCP",
        type: "application/mcp-server-card+json",
        url: abs(paths.mcpCard),
        representativeQueries: [
          "list Bridger Tower's essays",
          "who is Bridger Tower",
          "how do I contact Bridger Tower",
          "get the markdown for a post on bridger.to",
        ],
      },
      {
        identifier: "urn:air:bridger.to:api:catalog",
        displayName: "bridger.to API catalog",
        type: "application/linkset+json",
        url: abs(paths.apiCatalog),
        representativeQueries: [
          "what APIs does bridger.to expose",
          "where is the OpenAPI spec for bridger.to",
          "health check for bridger.to APIs",
        ],
      },
      {
        identifier: "urn:air:bridger.to:skill:bridger-to",
        displayName: "bridger-to agent skill",
        type: "text/markdown",
        url: abs(paths.skill),
        representativeQueries: [
          "skill for researching Bridger Tower",
          "how should an agent read bridger.to",
        ],
      },
      {
        identifier: "urn:air:bridger.to:schema:openapi",
        displayName: "bridger.to OpenAPI",
        type: "application/json",
        url: abs(paths.openapi),
        representativeQueries: [
          "subscribe to Bridger Tower's newsletter via API",
          "fetch published posts as JSON",
        ],
      },
    ],
  };
}

const standardResponseHeaders = {
  "API-Version": { $ref: "#/components/headers/ApiVersion" },
  RateLimit: { $ref: "#/components/headers/RateLimit" },
  "RateLimit-Policy": { $ref: "#/components/headers/RateLimitPolicy" },
  "RateLimit-Limit": { $ref: "#/components/headers/RateLimitLimit" },
  "RateLimit-Remaining": { $ref: "#/components/headers/RateLimitRemaining" },
  "RateLimit-Reset": { $ref: "#/components/headers/RateLimitReset" },
};

export function openApiDocument() {
  return {
    openapi: "3.1.0",
    info: {
      title: `${SITE_NAME} API`,
      version: SITE_VERSION,
      summary: "Versioned public REST and MCP APIs for bridger.to.",
      description:
        "Public, zero-auth REST and MCP APIs for Bridger Tower's website (posts, newsletter, health, and MCP). " +
        "Versioning: REST endpoints are versioned via URL path (/api/v1/...) and return an API-Version header. " +
        "Deprecation policy: breaking changes are introduced under a new major path (/api/v2/...); deprecated endpoints emit RFC 8594 Deprecation and Sunset headers with at least 90 days notice. " +
        "Rate limits: all endpoints return standard RFC RateLimit headers (120 requests/minute) and Retry-After on HTTP 429. " +
        "Errors: all 4xx and 5xx responses return RFC 9457 application/problem+json payloads.",
      contact: {
        name: SITE_NAME,
        url: abs(paths.developers),
        email: CONTACT_EMAIL,
      },
    },
    externalDocs: {
      description: "Developer Portal & Interactive Sandbox",
      url: abs(paths.developers),
    },
    servers: [
      {
        url: SITE_URL,
        description: "Production (v1)",
      },
    ],
    "x-versioning-policy": {
      strategy: "url-path-and-header",
      currentVersion: `v${API_VERSION}`,
      header: "API-Version",
      deprecationHeaders: ["Deprecation", "Sunset"],
      minimumNoticeDays: 90,
      documentationUrl: abs(paths.developers),
    },
    components: {
      parameters: {
        ApiVersion: {
          name: "API-Version",
          in: "header",
          required: false,
          description: "Optional API version selector. Defaults to 1.",
          schema: {
            type: "string",
            enum: [API_VERSION],
            default: API_VERSION,
          },
        },
      },
      headers: {
        ApiVersion: {
          description: "Active API version serving the response.",
          schema: { type: "string", example: API_VERSION },
        },
        RateLimit: {
          description: "IETF RateLimit header summarizing current quota window.",
          schema: {
            type: "string",
            example: "limit=120, remaining=119, reset=60",
          },
        },
        RateLimitPolicy: {
          description: "IETF RateLimit-Policy header (quota;w=windowSeconds).",
          schema: { type: "string", example: "120;w=60" },
        },
        RateLimitLimit: {
          description: "Maximum requests allowed in the current window.",
          schema: { type: "integer", example: 120 },
        },
        RateLimitRemaining: {
          description: "Remaining requests in the current window.",
          schema: { type: "integer", example: 119 },
        },
        RateLimitReset: {
          description: "Seconds until the current rate-limit window resets.",
          schema: { type: "integer", example: 60 },
        },
        RetryAfter: {
          description: "Seconds to wait before retrying after HTTP 429.",
          schema: { type: "integer", example: 60 },
        },
        Deprecation: {
          description: "RFC 8594 deprecation indicator when an endpoint is deprecated.",
          schema: { type: "string" },
        },
        Sunset: {
          description: "RFC 8594 HTTP-date after which a deprecated endpoint may be removed.",
          schema: { type: "string" },
        },
      },
      schemas: {
        PostSummary: {
          type: "object",
          description: "Metadata summary for a published essay.",
          required: ["slug", "title", "description", "date", "tags", "url"],
          additionalProperties: false,
          properties: {
            slug: {
              type: "string",
              description: "Unique URL slug for the essay.",
              example: "ui-of-ai",
            },
            title: {
              type: "string",
              description: "Title of the essay.",
            },
            description: {
              type: "string",
              description: "Short summary or excerpt.",
            },
            date: {
              type: "string",
              format: "date",
              description: "Publication date in ISO 8601 format.",
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "Topic tags associated with the essay.",
            },
            url: {
              type: "string",
              format: "uri",
              description: "Canonical URL of the essay.",
            },
          },
        },
        PostDetail: {
          type: "object",
          description: "Full essay metadata and raw Markdown content.",
          required: [
            "slug",
            "title",
            "description",
            "date",
            "tags",
            "url",
            "markdown",
          ],
          additionalProperties: false,
          properties: {
            slug: { type: "string", description: "Unique URL slug for the essay." },
            title: { type: "string", description: "Title of the essay." },
            description: { type: "string", description: "Short summary or excerpt." },
            date: {
              type: "string",
              format: "date",
              description: "Publication date in ISO 8601 format.",
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "Topic tags associated with the essay.",
            },
            url: {
              type: "string",
              format: "uri",
              description: "Canonical URL of the essay.",
            },
            markdown: {
              type: ["string", "null"],
              description: "Raw Markdown/MDX source body of the essay.",
            },
          },
        },
        PostListResponse: {
          type: "object",
          description: "List of published essays.",
          required: ["posts"],
          additionalProperties: false,
          properties: {
            posts: {
              type: "array",
              items: { $ref: "#/components/schemas/PostSummary" },
            },
          },
        },
        SubscribeRequest: {
          type: "object",
          description: "Newsletter subscription request payload.",
          required: ["email"],
          additionalProperties: false,
          properties: {
            email: {
              type: "string",
              format: "email",
              description: "Subscriber email address.",
            },
            source: {
              type: "string",
              description: "Optional signup source label.",
            },
            userGroup: {
              type: "string",
              description: "Optional subscriber group label.",
            },
          },
        },
        SubscribeResponse: {
          type: "object",
          description: "Confirmation of newsletter subscription.",
          required: ["success", "id"],
          additionalProperties: false,
          properties: {
            success: {
              type: "boolean",
              description: "Whether the subscription succeeded.",
            },
            id: {
              type: ["string", "null"],
              description: "External subscriber identifier, if returned.",
            },
          },
        },
        HealthResponse: {
          type: "object",
          description: "Service liveness and version metadata.",
          required: ["status", "version", "apiVersion", "time"],
          additionalProperties: false,
          properties: {
            status: {
              type: "string",
              enum: ["ok"],
              description: "Current service health status.",
            },
            version: {
              type: "string",
              description: "Application semantic version.",
              example: SITE_VERSION,
            },
            apiVersion: {
              type: "string",
              description: "Active REST API major version.",
              example: API_VERSION,
            },
            time: {
              type: "string",
              format: "date-time",
              description: "Server UTC timestamp in ISO 8601 format.",
            },
          },
        },
        McpJsonRpcRequest: {
          type: "object",
          description: "JSON-RPC 2.0 request envelope for the MCP Streamable HTTP endpoint.",
          required: ["jsonrpc", "method"],
          properties: {
            jsonrpc: {
              type: "string",
              enum: ["2.0"],
            },
            id: {
              type: ["string", "integer", "null"],
              description: "Request identifier omitted for notifications.",
            },
            method: {
              type: "string",
              description: "MCP method name, such as initialize, ping, tools/list, or tools/call.",
              example: "tools/list",
            },
            params: {
              type: "object",
              description: "Method-specific arguments.",
              additionalProperties: true,
            },
          },
        },
        McpJsonRpcError: {
          type: "object",
          required: ["code", "message"],
          properties: {
            code: { type: "integer", description: "JSON-RPC 2.0 error code." },
            message: { type: "string", description: "Human-readable error message." },
          },
        },
        McpJsonRpcResponse: {
          type: "object",
          description: "JSON-RPC 2.0 response envelope returned by the MCP endpoint.",
          required: ["jsonrpc", "id"],
          properties: {
            jsonrpc: { type: "string", enum: ["2.0"] },
            id: { type: ["string", "integer", "null"] },
            result: {
              type: "object",
              additionalProperties: true,
              description: "Method result payload when successful.",
            },
            error: {
              $ref: "#/components/schemas/McpJsonRpcError",
            },
          },
        },
        ProblemDetails: {
          type: "object",
          description: "RFC 9457 typed error response object.",
          required: ["type", "title", "status", "code", "detail"],
          properties: {
            type: {
              type: "string",
              format: "uri",
              description: "URI reference identifying the problem type.",
            },
            title: {
              type: "string",
              description: "Short, human-readable summary of the error.",
            },
            status: {
              type: "integer",
              description: "HTTP status code generated by the origin server.",
            },
            code: {
              type: "string",
              description: "Stable machine-readable error code.",
              example: "not_found",
            },
            detail: {
              type: "string",
              description: "Human-readable explanation specific to this error occurrence.",
            },
            error: {
              type: "string",
              description: "Legacy alias matching detail for backwards compatibility.",
            },
            instance: {
              type: "string",
              description: "URI reference identifying the specific occurrence.",
            },
          },
        },
      },
      responses: {
        BadRequest: {
          description: "Invalid request payload or parameters.",
          headers: standardResponseHeaders,
          content: {
            "application/problem+json": {
              schema: { $ref: "#/components/schemas/ProblemDetails" },
            },
          },
        },
        NotFound: {
          description: "The requested resource does not exist.",
          headers: standardResponseHeaders,
          content: {
            "application/problem+json": {
              schema: { $ref: "#/components/schemas/ProblemDetails" },
            },
          },
        },
        TooManyRequests: {
          description: "Rate limit exceeded. Wait Retry-After seconds before retrying.",
          headers: {
            ...standardResponseHeaders,
            "Retry-After": { $ref: "#/components/headers/RetryAfter" },
          },
          content: {
            "application/problem+json": {
              schema: { $ref: "#/components/schemas/ProblemDetails" },
            },
          },
        },
        InternalServerError: {
          description: "Unexpected server error.",
          headers: standardResponseHeaders,
          content: {
            "application/problem+json": {
              schema: { $ref: "#/components/schemas/ProblemDetails" },
            },
          },
        },
      },
    },
    paths: {
      [paths.postsApiV1]: {
        get: {
          summary: "List published posts",
          description:
            "Returns all published essays on bridger.to ordered newest first. No authentication required.",
          operationId: "listPosts",
          parameters: [{ $ref: "#/components/parameters/ApiVersion" }],
          responses: {
            "200": {
              description: "List of published posts.",
              headers: standardResponseHeaders,
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/PostListResponse" },
                },
              },
            },
            "429": { $ref: "#/components/responses/TooManyRequests" },
            "500": { $ref: "#/components/responses/InternalServerError" },
          },
        },
      },
      [`${paths.postsApiV1}/{slug}`]: {
        get: {
          summary: "Get a published post",
          description:
            "Returns metadata and raw Markdown for a single published essay identified by its slug.",
          operationId: "getPost",
          parameters: [
            { $ref: "#/components/parameters/ApiVersion" },
            {
              name: "slug",
              in: "path",
              required: true,
              description: "Post slug, for example ui-of-ai or json-ld.",
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": {
              description: "Published essay details and Markdown source.",
              headers: standardResponseHeaders,
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/PostDetail" },
                },
              },
            },
            "404": { $ref: "#/components/responses/NotFound" },
            "429": { $ref: "#/components/responses/TooManyRequests" },
            "500": { $ref: "#/components/responses/InternalServerError" },
          },
        },
      },
      [paths.subscribeV1]: {
        post: {
          summary: "Subscribe to the newsletter",
          description:
            "Subscribes an email address to Bridger Tower's newsletter.",
          operationId: "subscribe",
          parameters: [{ $ref: "#/components/parameters/ApiVersion" }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SubscribeRequest" },
              },
            },
          },
          responses: {
            "201": {
              description: "Email subscribed.",
              headers: standardResponseHeaders,
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/SubscribeResponse" },
                },
              },
            },
            "400": { $ref: "#/components/responses/BadRequest" },
            "429": { $ref: "#/components/responses/TooManyRequests" },
            "500": { $ref: "#/components/responses/InternalServerError" },
          },
        },
      },
      [paths.healthV1]: {
        get: {
          summary: "Health check",
          description:
            "Returns service liveness status, current version, and server timestamp.",
          operationId: "health",
          parameters: [{ $ref: "#/components/parameters/ApiVersion" }],
          responses: {
            "200": {
              description: "Service is healthy.",
              headers: standardResponseHeaders,
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/HealthResponse" },
                },
              },
            },
            "429": { $ref: "#/components/responses/TooManyRequests" },
            "500": { $ref: "#/components/responses/InternalServerError" },
          },
        },
      },
      [paths.mcp]: {
        post: {
          summary: "MCP Streamable HTTP endpoint",
          description:
            "JSON-RPC 2.0 Model Context Protocol endpoint exposing list_posts, get_post, and get_site_info tools.",
          operationId: "mcp",
          parameters: [{ $ref: "#/components/parameters/ApiVersion" }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/McpJsonRpcRequest" },
              },
            },
          },
          responses: {
            "200": {
              description: "JSON-RPC 2.0 MCP response.",
              headers: standardResponseHeaders,
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/McpJsonRpcResponse" },
                },
              },
            },
            "400": {
              description: "Malformed JSON-RPC request.",
              headers: standardResponseHeaders,
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/McpJsonRpcResponse" },
                },
              },
            },
            "429": { $ref: "#/components/responses/TooManyRequests" },
            "500": { $ref: "#/components/responses/InternalServerError" },
          },
        },
      },
    },
  };
}

export function apiDocsMarkdown(): string {
  return `# ${SITE_NAME} API

Public, free-to-use REST and MCP APIs for ${SITE_URL}. No API key or access token is required.

## Developer Portal & Sandbox

Visit ${abs(paths.developers)} for quickstart guides, MCP setup, and an interactive request sandbox.

## Discovery

- Developer portal: ${abs(paths.developers)}
- API catalog: ${abs(paths.apiCatalog)}
- OpenAPI 3.1 spec: ${abs(paths.openapi)}
- MCP server card: ${abs(paths.mcpCard)}
- ARD catalog: ${abs(paths.aiCatalog)}
- Agent skills index: ${abs(paths.skillsIndex)}
- Auth & anonymous tokens: ${abs(paths.authMd)}
- llms.txt: ${abs(paths.llms)}

## Versioning & Deprecation Policy

- **URL path versioning**: Current endpoints live under \`/api/v1/\`. Unversioned \`/api/\` paths remain supported as aliases to v1.
- **Version header**: Responses include \`API-Version: ${API_VERSION}\`. Clients may optionally send \`API-Version: ${API_VERSION}\`.
- **Deprecation**: Breaking changes will ship under a new major path (for example \`/api/v2/\`). Deprecated endpoints will emit RFC 8594 \`Deprecation\` and \`Sunset\` headers at least 90 days before removal.

## Rate Limits

All API responses include standard RFC rate-limit headers:

- \`RateLimit: limit=120, remaining=119, reset=60\`
- \`RateLimit-Policy: 120;w=60\`
- \`RateLimit-Limit\`, \`RateLimit-Remaining\`, \`RateLimit-Reset\`
- \`Retry-After\` on HTTP \`429 Too Many Requests\`

## Error Model (RFC 9457)

All 4xx and 5xx REST errors return \`Content-Type: application/problem+json\` with a consistent typed error object:

\`\`\`json
{
  "type": "${abs(paths.docsApi)}#error-not_found",
  "title": "Not Found",
  "status": 404,
  "code": "not_found",
  "detail": "Post \\"example\\" was not found.",
  "instance": "/api/v1/posts/example"
}
\`\`\`

## Endpoints

### \`GET /api/v1/posts\`

List published essays as JSON.

\`\`\`bash
curl -s ${abs(paths.postsApiV1)}
\`\`\`

### \`GET /api/v1/posts/{slug}\`

Fetch one essay as JSON, including raw Markdown.

\`\`\`bash
curl -s ${abs(paths.postsApiV1)}/ui-of-ai
\`\`\`

### \`GET /api/v1/health\`

Liveness check returning status, version, API version, and server timestamp.

\`\`\`bash
curl -s ${abs(paths.healthV1)}
\`\`\`

### \`POST /api/v1/subscribe\`

Newsletter signup.

\`\`\`bash
curl -X POST ${abs(paths.subscribeV1)} \\
  -H "Content-Type: application/json" \\
  -d '{"email":"you@example.com"}'
\`\`\`

### \`POST /mcp\`

MCP Streamable HTTP (JSON-RPC 2.0). Tools: \`list_posts\`, \`get_post\`, \`get_site_info\`.

\`\`\`bash
curl -X POST ${abs(paths.mcp)} \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
\`\`\`

## Markdown Content Negotiation

Send \`Accept: text/markdown\` on HTML pages (including 404s) to receive clean Markdown with \`x-markdown-tokens\` metadata.
`;
}

export function robotsTxt(): string {
  return `User-agent: *
Allow: /
Content-Signal: ai-train=yes, search=yes, ai-input=yes

User-agent: GPTBot
Allow: /
Content-Signal: ai-train=yes, search=yes, ai-input=yes

User-agent: ChatGPT-User
Allow: /
Content-Signal: ai-train=yes, search=yes, ai-input=yes

User-agent: ClaudeBot
Allow: /
Content-Signal: ai-train=yes, search=yes, ai-input=yes

User-agent: Google-Extended
Allow: /
Content-Signal: ai-train=yes, search=yes, ai-input=yes

User-agent: PerplexityBot
Allow: /
Content-Signal: ai-train=yes, search=yes, ai-input=yes

Sitemap: ${abs(paths.sitemap)}
Agentmap: ${abs(paths.aiCatalog)}
`;
}
