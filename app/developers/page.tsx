import { Section, Container } from "@/components/ds";
import { AnimatedContent } from "@/components/site/animated-content";
import { CursorArrow } from "@/components/site/cursor-arrow";
import { ApiSandbox } from "@/components/site/api-sandbox";
import Link from "next/link";

import type { Metadata } from "next";

import {
  abs,
  API_VERSION,
  paths,
  SITE_NAME,
  SITE_URL,
  pageAlternates,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "Developers — API, MCP Server & Sandbox",
  description: `Developer portal for ${SITE_NAME} (${SITE_URL}): public v1 REST API, OpenAPI 3.1 specification, Streamable HTTP MCP server, Markdown content negotiation, and live sandbox.`,
  alternates: pageAlternates("/developers"),
};

const discoveryLinks = [
  { href: paths.docsApi, label: "API Docs (Markdown)" },
  { href: paths.openapi, label: "OpenAPI 3.1 Spec" },
  { href: paths.mcpCard, label: "MCP Server Card" },
  { href: paths.apiCatalog, label: "API Catalog (RFC 9727)" },
  { href: paths.skillsIndex, label: "Agent Skills Index" },
  { href: paths.authMd, label: "Agent Auth Guide" },
  { href: paths.llms, label: "llms.txt" },
  { href: paths.rss, label: "RSS Feed" },
];

const endpoints = [
  {
    method: "GET",
    path: paths.postsApiV1,
    description: "List all published essays as typed JSON.",
  },
  {
    method: "GET",
    path: `${paths.postsApiV1}/{slug}`,
    description: "Fetch one published essay with metadata and raw Markdown.",
  },
  {
    method: "GET",
    path: paths.healthV1,
    description: "Service liveness check with version and UTC timestamp.",
  },
  {
    method: "POST",
    path: paths.subscribeV1,
    description: "Subscribe an email address to the newsletter.",
  },
  {
    method: "POST",
    path: paths.mcp,
    description:
      "MCP Streamable HTTP JSON-RPC endpoint (list_posts, get_post, get_site_info).",
  },
];

export default function DevelopersPage() {
  return (
    <Section>
      <Container className="space-y-8">
        <AnimatedContent>
          <div className="text-pretty space-y-3">
            <h2>
              Public REST API, Model Context Protocol (MCP) server, and
              machine-readable discovery surfaces for {SITE_NAME}.
            </h2>
            <p className="text-muted-foreground">
              Free, open, and zero-auth by default. Read essays as JSON or raw
              Markdown, connect any MCP client, or test endpoints live in the
              sandbox below.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-muted-foreground text-[0.8rem]">
              Authentication &amp; Access
            </h3>
            <p className="text-muted-foreground text-sm text-pretty">
              All public read endpoints and MCP tools work immediately with no
              API key, signup form, or billing tier. Agents that prefer an
              explicit OAuth bearer token flow can self-register anonymously via{" "}
              <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">
                POST /agent/identity
              </code>{" "}
              and exchange for a bearer token at{" "}
              <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">
                POST /oauth/token
              </code>{" "}
              (see{" "}
              <Link
                href={paths.authMd}
                className="underline underline-offset-2 hover:text-primary"
              >
                auth.md
              </Link>
              ).
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-muted-foreground text-[0.8rem]">Quickstart</h3>
            <pre className="overflow-x-auto rounded border border-border bg-muted/40 p-3 text-xs font-mono leading-relaxed">
{`# List published essays (REST API v${API_VERSION})
curl -s ${abs(paths.postsApiV1)}

# Request any page as clean Markdown
curl -s -H "Accept: text/markdown" ${SITE_URL}/about

# Call the Bridger Tower MCP server
curl -s -X POST ${abs(paths.mcp)} \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`}
            </pre>
          </div>

          <div className="space-y-2">
            <h3 className="text-muted-foreground text-[0.8rem]">
              Interactive Sandbox
            </h3>
            <p className="text-muted-foreground text-sm">
              Run live requests directly against {SITE_URL} and inspect response
              payloads, <code className="font-mono text-xs">API-Version</code>,
              and RFC <code className="font-mono text-xs">RateLimit</code>{" "}
              headers.
            </p>
            <ApiSandbox />
          </div>

          <div className="space-y-2">
            <h3 className="text-muted-foreground text-[0.8rem]">
              Endpoints (v{API_VERSION})
            </h3>
            <div className="grid gap-0.5 bg-muted dark:bg-muted/50 p-0.5 rounded">
              {endpoints.map((ep) => (
                <div
                  key={`${ep.method}-${ep.path}`}
                  className="bg-background p-3 rounded flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
                >
                  <span className="font-mono text-xs text-primary shrink-0">
                    {ep.method} {ep.path}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {ep.description}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-muted-foreground text-[0.8rem]">
              Versioning, Rate Limits &amp; Errors
            </h3>
            <div className="space-y-2 text-sm text-muted-foreground text-pretty">
              <p>
                <strong className="text-foreground font-medium">
                  Versioning &amp; Deprecation:
                </strong>{" "}
                REST endpoints are versioned via URL path (
                <code className="font-mono text-xs">/api/v1/</code>) and emit an{" "}
                <code className="font-mono text-xs">API-Version: {API_VERSION}</code>{" "}
                response header. Breaking changes will be introduced under a new
                major path (e.g.{" "}
                <code className="font-mono text-xs">/api/v2/</code>). Deprecated
                endpoints include RFC 8594{" "}
                <code className="font-mono text-xs">Deprecation</code> and{" "}
                <code className="font-mono text-xs">Sunset</code> headers with
                at least 90 days advance notice.
              </p>
              <p>
                <strong className="text-foreground font-medium">
                  Rate Limits:
                </strong>{" "}
                API responses include standard IETF{" "}
                <code className="font-mono text-xs">RateLimit</code>,{" "}
                <code className="font-mono text-xs">RateLimit-Policy</code>,{" "}
                <code className="font-mono text-xs">RateLimit-Limit</code>,{" "}
                <code className="font-mono text-xs">RateLimit-Remaining</code>,
                and <code className="font-mono text-xs">RateLimit-Reset</code>{" "}
                headers (120 requests/minute), plus{" "}
                <code className="font-mono text-xs">Retry-After</code> on HTTP
                429 responses.
              </p>
              <p>
                <strong className="text-foreground font-medium">
                  Typed Errors:
                </strong>{" "}
                All 4xx and 5xx REST errors return RFC 9457{" "}
                <code className="font-mono text-xs">
                  application/problem+json
                </code>{" "}
                objects containing{" "}
                <code className="font-mono text-xs">type</code>,{" "}
                <code className="font-mono text-xs">title</code>,{" "}
                <code className="font-mono text-xs">status</code>,{" "}
                <code className="font-mono text-xs">code</code>, and{" "}
                <code className="font-mono text-xs">detail</code>.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-muted-foreground text-[0.8rem]">
              MCP Server &amp; Discovery Resources
            </h3>
            <p className="text-muted-foreground text-sm text-pretty">
              Connect any Model Context Protocol client using Streamable HTTP at{" "}
              <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">
                {abs(paths.mcp)}
              </code>
              . Available tools:{" "}
              <code className="font-mono text-xs">list_posts</code>,{" "}
              <code className="font-mono text-xs">get_post</code>, and{" "}
              <code className="font-mono text-xs">get_site_info</code>.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5 bg-muted dark:bg-muted/50 p-0.5 rounded">
              {discoveryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-1.5 hover:text-primary group bg-background p-2 rounded text-sm"
                >
                  <CursorArrow
                    variant="up-right"
                    strokeWidth={1.5}
                    size={18}
                    className="shrink-0"
                  />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </AnimatedContent>
      </Container>
    </Section>
  );
}
