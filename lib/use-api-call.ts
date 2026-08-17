"use client";

import { useCallback, useState } from "react";

type ApiErrorBody = { error?: { code?: number; message?: string } };

export type RailStatus = "idle" | "calling" | number | "error";

export function useApiCall<T>() {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [httpStatus, setHttpStatus] = useState<number | null>(null);
  const [request, setRequest] = useState<unknown>(undefined);
  const [response, setResponse] = useState<unknown>(undefined);

  const run = useCallback(async (input: RequestInfo, init?: RequestInit) => {
    setLoading(true);
    setError(null);
    setHttpStatus(null);

    const url = typeof input === "string" ? input : String(input);
    let parsedBody: unknown;
    if (typeof init?.body === "string") {
      try {
        parsedBody = JSON.parse(init.body);
      } catch {
        parsedBody = init.body;
      }
    }
    setRequest({
      method: init?.method ?? "GET",
      url,
      body: parsedBody,
    });

    try {
      const res = await fetch(input, init);
      const body = await res.json();
      setHttpStatus(res.status);
      setResponse(body);
      if (!res.ok) {
        const message =
          (body as ApiErrorBody)?.error?.message ??
          `Request failed (${res.status})`;
        setError(message);
        setData(null);
        return null;
      }
      setData(body as T);
      return body as T;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
      setData(null);
      setResponse(undefined);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const railStatus: RailStatus = loading
    ? "calling"
    : error && httpStatus === null
      ? "error"
      : (httpStatus ?? "idle");

  return { data, error, loading, railStatus, request, response, run };
}
