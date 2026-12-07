import {
  apiJsonResponse,
  optionsResponse,
  problemResponse,
} from "@/lib/agent/http";
import { paths } from "@/lib/site";

const LOOPS_API_KEY = process.env.LOOPS_API_KEY;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return problemResponse({
      status: 400,
      code: "invalid_json",
      title: "Bad Request",
      detail: "Request body must be valid JSON.",
      instance: paths.subscribeV1,
    });
  }

  const record =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const source = typeof record.source === "string" ? record.source : undefined;
  const userGroup =
    typeof record.userGroup === "string" ? record.userGroup : undefined;

  if (!email) {
    return problemResponse({
      status: 400,
      code: "missing_email",
      title: "Bad Request",
      detail: "Email is required.",
      instance: paths.subscribeV1,
    });
  }

  if (!EMAIL_PATTERN.test(email)) {
    return problemResponse({
      status: 400,
      code: "invalid_email",
      title: "Bad Request",
      detail: "Email must be a valid email address.",
      instance: paths.subscribeV1,
    });
  }

  try {
    const response = await fetch(
      "https://app.loops.so/api/v1/contacts/create",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOOPS_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, source, userGroup }),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to create contact in Loops");
    }

    const data = (await response.json()) as { id?: string };

    return apiJsonResponse({ success: true, id: data.id ?? null }, 201, {
      "Cache-Control": "no-store",
    });
  } catch (error) {
    console.error("Error in subscribe API:", error);
    return problemResponse({
      status: 500,
      code: "upstream_error",
      title: "Internal Server Error",
      detail: "Failed to create newsletter subscription.",
      instance: paths.subscribeV1,
    });
  }
}

export function OPTIONS() {
  return optionsResponse();
}
