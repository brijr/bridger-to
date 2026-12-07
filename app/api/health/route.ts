import { apiJsonResponse, optionsResponse } from "@/lib/agent/http";
import { API_VERSION, SITE_VERSION } from "@/lib/site";

export function GET() {
  return apiJsonResponse({
    status: "ok",
    version: SITE_VERSION,
    apiVersion: API_VERSION,
    time: new Date().toISOString(),
  });
}

export function OPTIONS() {
  return optionsResponse();
}
