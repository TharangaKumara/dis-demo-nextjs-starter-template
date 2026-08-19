import { submitBirthNotification } from "@/lib/api-clients/birth-registration";
import type { BirthNotificationRequest } from "@/lib/api-types";
import { RouteInputError } from "@/lib/gateway-fallback";
import { handleRoute } from "@/lib/route-utils";

export async function POST(request: Request) {
  return handleRoute(async () => {
    const body = (await request.json()) as BirthNotificationRequest;
    if (!body?.facilityDetails?.facilityId || !body.motherDetails?.fullName) {
      throw new RouteInputError(
        "facilityDetails and motherDetails.fullName are required.",
      );
    }
    if (!Array.isArray(body.children) || body.children.length < 1) {
      throw new RouteInputError("At least one child is required.");
    }
    const result = await submitBirthNotification({
      ...body,
      numberOfChildren: body.children.length,
    });
    return { ...result.data, source: result.source };
  });
}
