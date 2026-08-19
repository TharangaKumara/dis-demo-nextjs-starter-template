import { handleRoute } from "@/lib/route-utils";
import { getRegistrySnapshot } from "@/lib/seed-store";

export async function GET() {
  return handleRoute(async () => getRegistrySnapshot());
}
