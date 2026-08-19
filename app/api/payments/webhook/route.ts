import { handleRoute } from "@/lib/route-utils";

export async function POST() {
  return handleRoute(async () => ({
    received: true,
    mockedBecause:
      "notify_url is required by initiatePayment; the sandbox spec does not define the webhook contract.",
  }));
}
