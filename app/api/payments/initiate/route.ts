import { initiatePayment } from "@/lib/api-clients/payments";
import type { PaymentInitiateRequest } from "@/lib/api-types";
import { RouteInputError } from "@/lib/gateway-fallback";
import { handleRoute } from "@/lib/route-utils";
import {
  CERTIFICATE_FEE,
  mockInitiatePayment,
  rememberPayment,
} from "@/lib/seed-store";

function originFrom(request: Request) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  return host ? `${proto}://${host}` : "http://localhost:3003";
}

export async function POST(request: Request) {
  return handleRoute(async () => {
    const incoming = (await request.json()) as {
      notificationId?: string;
      metadata?: PaymentInitiateRequest["metadata"];
    };
    if (!incoming.metadata?.email || !incoming.metadata.first_name) {
      throw new RouteInputError(
        "Payer metadata (first_name, last_name, email) is required.",
      );
    }

    const origin = originFrom(request);
    const body: PaymentInitiateRequest = {
      merchant_id: CERTIFICATE_FEE.merchantId,
      amount: CERTIFICATE_FEE.amount,
      currency: CERTIFICATE_FEE.currency,
      notify_url: `${origin}/api/payments/webhook`,
      return_url: `${origin}/complete`,
      metadata: incoming.metadata,
    };

    const result = await initiatePayment(body, {
      origin,
      notificationId: incoming.notificationId,
    });
    let transactionId = result.data?.data?.transaction_id;
    let source = result.source;
    if (!transactionId) {
      const mocked = mockInitiatePayment(body, {
        origin,
        notificationId: incoming.notificationId,
      });
      transactionId = mocked.data.transaction_id;
      source = "mock";
    }
    rememberPayment(transactionId, body, {
      notificationId: incoming.notificationId,
      mocked: source === "mock",
    });

    return {
      status: "success",
      message: "Payment session created.",
      source,
      mockedCheckout: true,
      data: {
        transaction_id: transactionId,
        redirect_url: `${origin}/pay/${transactionId}`,
      },
    };
  });
}
