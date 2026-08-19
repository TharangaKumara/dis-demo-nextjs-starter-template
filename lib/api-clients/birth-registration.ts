import "server-only";

import type {
  BirthNotificationRequest,
  BirthNotificationResponse,
  PatientLifecycleBirthRegistrationRequest,
  PatientLifecycleBirthRegistrationResponse,
} from "@/lib/api-types";
import { disFetch } from "@/lib/dis-gateway";
import { env } from "@/lib/env";
import { withGatewayFallback } from "@/lib/gateway-fallback";
import {
  mockSubmitBirthNotification,
  mockSyncRegisteredBirth,
} from "@/lib/seed-store";

function apiBaseUrl() {
  return `${env.disGatewayBaseUrl}/birth-registration/v1.0.0`;
}

export function submitBirthNotification(body: BirthNotificationRequest) {
  return withGatewayFallback(
    () =>
      disFetch<BirthNotificationResponse>(apiBaseUrl(), "/v1/births/notifications", {
        method: "POST",
        body,
      }),
    () => mockSubmitBirthNotification(body),
  );
}

export function syncRegisteredBirth(
  body: PatientLifecycleBirthRegistrationRequest,
) {
  return withGatewayFallback(
    () =>
      disFetch<PatientLifecycleBirthRegistrationResponse>(apiBaseUrl(), "/v1/patients/lifecycle/birth-registration", {
        method: "POST",
        body,
      }),
    () => mockSyncRegisteredBirth(body),
  );
}
