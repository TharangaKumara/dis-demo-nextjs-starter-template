import { handleRoute } from "@/lib/route-utils";
import { RouteInputError } from "@/lib/gateway-fallback";
import { CERTIFICATE_FEE, getPayment, MOCK_BANK } from "@/lib/seed-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ transactionId: string }> },
) {
  const { transactionId } = await context.params;
  return handleRoute(async () => {
    const payment = getPayment(transactionId);
    if (!payment) {
      throw new RouteInputError("Payment session not found.", 404);
    }
    return {
      payment,
      bank: MOCK_BANK,
      certificateFee: CERTIFICATE_FEE,
      mockedBecause:
        "Payment Sandbox OpenAPI only defines POST /api/sandbox/initiate. Checkout and bank settlement are mocked.",
    };
  });
}
