import { retrieveNicFromSeed } from "@/lib/api-clients/identity";
import { RouteInputError } from "@/lib/gateway-fallback";
import { handleRoute } from "@/lib/route-utils";

export async function POST(request: Request) {
  return handleRoute(async () => {
    const body = (await request.json()) as { nic?: string };
    const nic = body.nic?.trim() ?? "";
    if (!nic) {
      throw new RouteInputError("NIC number is required.");
    }
    const result = retrieveNicFromSeed(nic);
    if (!result.record) {
      throw new RouteInputError(
        "No synthetic NIC record matched. Try a seed NIC such as 736604450V.",
        404,
      );
    }
    return result;
  });
}
