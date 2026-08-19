import "server-only";

import { lookupNic } from "@/lib/seed-store";

/**
 * NIC retrieval against the live DRP Identity Data Services API is not
 * called from this demo: the OpenAPI token flow requires organization
 * credentials that must stay off the browser and off logs. Parent
 * verification uses the synthetic nic_records seed instead.
 */
export function retrieveNicFromSeed(nic: string) {
  const record = lookupNic(nic);
  return {
    source: "mock" as const,
    mockedBecause: "identity-lookup-uses-seed-records",
    record,
  };
}
