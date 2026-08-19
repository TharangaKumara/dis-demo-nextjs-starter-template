# DIS Next.js Starter — Design

This repository is a Digital Birth Register on GovTech Sri Lanka's Digital
Integration Sandbox (DIS). It uses the Birth Registration and Payment Sandbox
OpenAPI documents, plus seed data for identity lookup and bank settlement.

## Architecture

```text
Browser
  → Next.js Route Handler        app/api/*
      → typed API client         lib/api-clients/*
          → disFetch             lib/dis-gateway.ts
              → DIS gateway  (or seed mock on failure / missing operation)
                  → subscribed API sandbox
```

The application uses a backend-for-frontend (BFF). Browser components call same-origin endpoints in `app/api/`; those server-side handlers call the DIS gateway or a seed-backed mock.

### Responsibilities

- **Pages and components** collect input and render application states. They never receive DIS credentials.
- **Route Handlers** validate browser input, invoke one or more typed clients, and return an application-friendly response.
- **API clients** define request and response types and map each operation to the path described by its OpenAPI specification.
- **`disFetch`** adds DIS authentication headers, serializes JSON bodies, builds query strings, applies a timeout, and normalizes upstream failures.
- **`handleRoute`** converts gateway errors to a consistent JSON response.
- **`seed-store`** loads `openAPI/seed-data/` CSVs and implements mock operations when the gateway is down or the spec has no matching path.

## Request flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant BFF as Next.js Route Handler
    participant Gateway as DIS Gateway
    participant Mock as Seed store

    User->>Browser: Submit birth or payment action
    Browser->>BFF: Same-origin request
    alt Documented DIS operation
        BFF->>Gateway: Authenticated API request
        Gateway-->>BFF: Status and payload
    else Missing operation or gateway error
        BFF->>Mock: Complete the same response shape
        Mock-->>BFF: Seed-backed payload
    end
    BFF-->>Browser: Application response
    Browser-->>User: Render outcome
```

## Documented vs mocked steps

| Step | Source |
| --- | --- |
| Parent NIC lookup | Mock from `nic_records.csv` (live DRP OAuth not used) |
| Submit birth notification | `openAPI/ministry-of-health-interoperability-api-birth-registration.yaml` |
| Sync registered birth | Same birth-registration spec |
| Initiate payment | `openAPI/payment-sandbox-api.yaml` |
| Bank checkout / capture | Mock (not in the payment spec) |
| Payment webhook | Mock receiver for required `notify_url` |

## Security boundary

`DIS_CLIENT_ID` and `DIS_API_KEY` are secrets. They are read only by
server-only modules and attached on the BFF-to-gateway hop as
`X-DIS-CLIENT-ID` and `X-DIS-API-KEY`.

Rules for applications built from this template:

1. Keep credentials in `.env.local` for local development and in the hosting platform's secret store for deployments.
2. Never use `NEXT_PUBLIC_` for DIS credentials.
3. Never call the DIS gateway directly from a Client Component.
4. Validate and authorize browser input in the Route Handler.
5. Return only data the interface needs; do not proxy sensitive upstream fields by default.
6. Do not log credentials or complete sensitive request payloads.

`lib/dis-gateway.ts` has an explicit `server-only` import so an accidental client import fails during development or build.

## Gateway URLs

The gateway base URL is configured once:

```text
DIS_GATEWAY_BASE_URL=https://gateway.stg.devportal.gov.lk
```

Each client composes its base URL from the API context and version in the OpenAPI `servers` URL:

```text
{DIS_GATEWAY_BASE_URL}/birth-registration/v1.0.0
{DIS_GATEWAY_BASE_URL}/payments/v1.0.0
```

Paths, methods, parameters, and payloads must come from the downloaded OpenAPI document. Do not infer request shapes from catalogue descriptions.

## Error model

`disFetch` throws `DisGatewayError` for:

- non-success upstream responses, preserving the HTTP status
- requests exceeding the configured timeout, returned as `504`
- network or transport failures, returned as `502`

`handleRoute` returns errors in one shape:

```json
{
  "error": {
    "code": 502,
    "message": "DIS gateway request errored"
  }
}
```

Unexpected server failures become `500` without exposing stack traces.
Applications can extend this model with input validation errors before calling the API client.

## Production considerations

This starter handles the gateway connection boundary, not every production requirement. Before release, assess:

- user authentication and authorization
- input validation and rate limiting
- audit and observability requirements
- consent, retention, and data classification
- accessibility and localization
- retries and idempotency for write operations
- deployment secret rotation
