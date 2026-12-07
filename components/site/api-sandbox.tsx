"use client";

import { useState } from "react";

type SandboxPreset = {
  id: string;
  label: string;
  method: "GET" | "POST";
  path: string;
  headers?: Record<string, string>;
  body?: string;
};

const PRESETS: SandboxPreset[] = [
  {
    id: "health",
    label: "GET /api/v1/health",
    method: "GET",
    path: "/api/v1/health",
  },
  {
    id: "posts",
    label: "GET /api/v1/posts",
    method: "GET",
    path: "/api/v1/posts",
  },
  {
    id: "mcp-tools",
    label: "POST /mcp (tools/list)",
    method: "POST",
    path: "/mcp",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(
      { jsonrpc: "2.0", id: 1, method: "tools/list" },
      null,
      2,
    ),
  },
  {
    id: "anon-register",
    label: "POST /agent/identity",
    method: "POST",
    path: "/agent/identity",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "anonymous" }, null, 2),
  },
];

type SandboxResult = {
  status: number;
  contentType: string;
  apiVersion: string | null;
  rateLimit: string | null;
  body: string;
};

export function ApiSandbox() {
  const [selected, setSelected] = useState<SandboxPreset>(PRESETS[0]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SandboxResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runRequest(preset: SandboxPreset) {
    setSelected(preset);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(preset.path, {
        method: preset.method,
        headers: preset.headers,
        body: preset.body,
      });

      const text = await response.text();
      let formatted = text;
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // Keep raw text when not JSON
      }

      setResult({
        status: response.status,
        contentType: response.headers.get("content-type") ?? "",
        apiVersion: response.headers.get("api-version"),
        rateLimit: response.headers.get("ratelimit"),
        body: formatted,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5 bg-muted dark:bg-muted/50 p-0.5 rounded">
        {PRESETS.map((preset) => {
          const isActive = selected.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => runRequest(preset)}
              disabled={loading}
              className={`text-left font-mono text-xs px-3 py-2 rounded transition-colors cursor-pointer ${
                isActive
                  ? "bg-background text-primary"
                  : "bg-background/80 text-foreground hover:text-primary"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="font-mono">
          {selected.method} {selected.path}
        </span>
        <button
          type="button"
          onClick={() => runRequest(selected)}
          disabled={loading}
          className="px-3 py-1 rounded bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50"
        >
          {loading ? "Running..." : "Send request"}
        </button>
      </div>

      {error && (
        <div className="text-xs text-destructive bg-muted/50 p-3 rounded font-mono">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-2 rounded border border-border bg-muted/30 p-3 text-xs font-mono">
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
            <span>HTTP {result.status}</span>
            {result.apiVersion && <span>API-Version: {result.apiVersion}</span>}
            {result.rateLimit && <span>RateLimit: {result.rateLimit}</span>}
          </div>
          <pre className="overflow-x-auto max-h-72 text-foreground whitespace-pre-wrap break-words">
            {result.body}
          </pre>
        </div>
      )}
    </div>
  );
}
