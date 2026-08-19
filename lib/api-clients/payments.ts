import "server-only";

import type { PaymentInitiateRequest, PaymentInitiateResponse } from "@/lib/api-types";
import { disFetch } from "@/lib/dis-gateway";
import { env } from "@/lib/env";
import { withGatewayFallback } from "@/lib/gateway-fallback";
import { mockInitiatePayment } from "@/lib/seed-store";

function apiBaseUrl() {
  return `${env.disGatewayBaseUrl}/payments/v1.0.0`;
}

export function initiatePayment(
  body: PaymentInitiateRequest,
  extras: { origin: string; notificationId?: string },
) {
  return withGatewayFallback(
    () =>
      disFetch<PaymentInitiateResponse>(apiBaseUrl(), "/api/sandbox/initiate", {
        method: "POST",
        body,
      }),
    () => mockInitiatePayment(body, extras),
  );
}
