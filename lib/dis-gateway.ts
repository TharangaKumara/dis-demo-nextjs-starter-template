import "server-only";
import { env } from "@/lib/env";

export class DisGatewayError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown
  ) {
    super(message);
    this.name = "DisGatewayError";
  }
}

type DisFetchOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  searchParams?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
  timeoutMs?: number;
};

function buildUrl(
  baseUrl: string,
  path: string,
  searchParams?: DisFetchOptions["searchParams"]
): string {
  const url = new URL(baseUrl.replace(/\/$/, "") + path);
  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

/**
 * Server-only fetch wrapper for every onboarded DIS gateway API.
 * Attaches the shared X-DIS-CLIENT-ID / X-DIS-API-KEY headers and
 * normalizes non-2xx responses into a DisGatewayError.
 */
export async function disFetch<T>(
  baseUrl: string,
  path: string,
  options: DisFetchOptions = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    searchParams,
    headers,
    timeoutMs = 10_000,
  } = options;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(buildUrl(baseUrl, path, searchParams), {
      method,
      headers: {
        accept: "application/json",
        "X-DIS-CLIENT-ID": env.disClientId,
        "X-DIS-API-KEY": env.disApiKey,
        ...(body ? { "content-type": "application/json" } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      cache: "no-store",
    });

    const text = await response.text();
    const data = text ? safeJsonParse(text) : undefined;

    if (!response.ok) {
      throw new DisGatewayError(
        `DIS gateway request failed: ${method} ${path} → ${response.status}`,
        response.status,
        data
      );
    }

    return data as T;
  } catch (error) {
    if (error instanceof DisGatewayError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new DisGatewayError(
        `DIS gateway request timed out: ${method} ${path}`,
        504
      );
    }
    throw new DisGatewayError(
      `DIS gateway request errored: ${method} ${path} — ${
        error instanceof Error ? error.message : String(error)
      }`,
      502
    );
  } finally {
    clearTimeout(timeout);
  }
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}
