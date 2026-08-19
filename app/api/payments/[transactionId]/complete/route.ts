import { handleRoute } from "@/lib/route-utils";
import { RouteInputError } from "@/lib/gateway-fallback";
import { completeMockBankPayment } from "@/lib/seed-store";

export async function POST(
  _request: Request,
  context: { params: Promise<{ transactionId: string }> },
) {
  const { transactionId } = await context.params;
  return handleRoute(async () => {
    const payment = completeMockBankPayment(transactionId);
    if (!payment) {
      throw new RouteInputError("Payment session not found.", 404);
    }
    return {
      status: "COMPLETED",
      mockedBecause:
        "No complete/capture operation exists in payment-sandbox-api.yaml.",
      payment,
    };
  });
}
