import "server-only";

import { DisGatewayError } from "@/lib/dis-gateway";

export class RouteInputError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
  ) {
    super(message);
    this.name = "RouteInputError";
  }
}

export async function withGatewayFallback<T>(
  live: () => Promise<T>,
  mock: () => T | Promise<T>,
): Promise<{ data: T; source: "live" | "mock" }> {
  try {
    const data = await live();
    return { data, source: "live" };
  } catch (error) {
    if (error instanceof DisGatewayError || error instanceof Error) {
      return { data: await mock(), source: "mock" };
    }
    throw error;
  }
}
