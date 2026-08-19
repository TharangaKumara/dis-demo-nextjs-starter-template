import { syncRegisteredBirth } from "@/lib/api-clients/birth-registration";
import type { PatientLifecycleBirthRegistrationRequest } from "@/lib/api-types";
import { RouteInputError } from "@/lib/gateway-fallback";
import { handleRoute } from "@/lib/route-utils";
import { getNotification } from "@/lib/seed-store";

export async function POST(request: Request) {
  return handleRoute(async () => {
    const body = (await request.json()) as PatientLifecycleBirthRegistrationRequest;
    if (
      !body?.notificationId ||
      !body.rgdRegistrationNumber ||
      !body.dateOfRegistration ||
      !body.registeredChildren?.length
    ) {
      throw new RouteInputError(
        "notificationId, rgdRegistrationNumber, dateOfRegistration, and registeredChildren are required.",
      );
    }
    if (!getNotification(body.notificationId)) {
      throw new RouteInputError("Unknown birth notification.", 404);
    }
    const result = await syncRegisteredBirth(body);
    return { ...result.data, source: result.source };
  });
}
