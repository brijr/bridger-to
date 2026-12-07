import { mcpServerCard } from "@/lib/agent/documents";
import { handleMcpRequest } from "@/lib/agent/mcp";
import {
  apiHeaders,
  apiJsonResponse,
  optionsResponse,
} from "@/lib/agent/http";

export async function GET() {
  return apiJsonResponse(mcpServerCard());
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      }),
      {
        status: 400,
        headers: apiHeaders("application/json; charset=utf-8", {
          "Cache-Control": "no-store",
        }),
      },
    );
  }

  const response = handleMcpRequest(body);
  if (!response) {
    return new Response(null, {
      status: 202,
      headers: apiHeaders("application/json; charset=utf-8", {
        "Cache-Control": "no-store",
      }),
    });
  }

  return new Response(`${JSON.stringify(response)}\n`, {
    status: 200,
    headers: apiHeaders("application/json; charset=utf-8", {
      "Cache-Control": "no-store",
    }),
  });
}

export function OPTIONS() {
  return optionsResponse();
}
