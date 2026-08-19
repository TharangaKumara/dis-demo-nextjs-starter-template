import "server-only";
import { NextResponse } from "next/server";
import { DisGatewayError } from "@/lib/dis-gateway";
import { RouteInputError } from "@/lib/gateway-fallback";

/** Normalizes upstream errors into a consistent { error } shape, never leaking upstream stack traces. */
export async function handleRoute<T>(
  fn: () => Promise<T>
): Promise<NextResponse> {
  try {
    const data = await fn();
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof RouteInputError) {
      return NextResponse.json(
        { error: { code: error.status, message: error.message } },
        { status: error.status }
      );
    }
    if (error instanceof DisGatewayError) {
      return NextResponse.json(
        { error: { code: error.status, message: error.message } },
        { status: error.status >= 400 && error.status < 600 ? error.status : 502 }
      );
    }
    return NextResponse.json(
      {
        error: {
          code: 500,
          message: "Unexpected server error.",
        },
      },
      { status: 500 }
    );
  }
}
