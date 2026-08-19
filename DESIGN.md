# DIS Next.js Starter — Design

This repository contains a read-only, seed-backed operations console for
GovTech Sri Lanka's Digital Integration Sandbox (DIS). It demonstrates the
identity, birth registration, and payment data journeys without making live
upstream requests.

## Architecture

```text
Browser
  → Next.js Route Handler        app/api/*
      → typed API client         lib/api-clients/*
          → disFetch             lib/dis-gateway.ts
              → DIS gateway
                  → subscribed API sandbox
```

The application uses a backend-for-frontend (BFF). Browser components call same-origin endpoints in `app/api/`; those server-side handlers call the DIS gateway.

### Responsibilities

- **Pages and components** collect input and render application states. They never receive DIS credentials.
- **Route Handlers** validate browser input, invoke one or more typed clients, and return an application-friendly response.
- **API clients** define request and response types and map each operation to the path described by its OpenAPI specification.
- **`disFetch`** adds DIS authentication headers, serializes JSON bodies, builds query strings, applies a timeout, and normalizes upstream failures.
- **`handleRoute`** converts gateway errors to a consistent JSON response.

## Request flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant BFF as Next.js Route Handler
    participant Gateway as DIS Gateway
    participant API as Subscribed API

    User->>Browser: Submit action
    Browser->>BFF: Same-origin request
    BFF->>Gateway: Authenticated API request
    Gateway->>API: Forward request
    API-->>Gateway: API response
    Gateway-->>BFF: Status and payload
    BFF-->>Browser: Application response
    Browser-->>User: Render outcome
```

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
DIS_GATEWAY_BASE_URL=https://gateway.dev.digieconcenter.gov.lk
```

Each client composes its base URL from the API context and version:

```text
{DIS_GATEWAY_BASE_URL}/{api-context}/{version}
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

## Extension points

### Add an API client

Create one server-only module per API or bounded domain in `lib/api-clients/`. Define types from the OpenAPI specification and use `disFetch` for transport.

### Add a Route Handler

Create a `route.ts` under `app/api/<resource>/`. Parse and validate the incoming request, call the client, then wrap the operation with `handleRoute`.

### Seed-backed console

`lib/seed-dashboard.ts` reads the CSV files under `openAPI/seed-data/` and
extracts service metadata from the OpenAPI YAML files. `app/page.tsx` loads
that server-only snapshot and passes it to the interactive dashboard. Secrets
and credential-like fields are removed before data crosses into the browser.

### Add a user journey

Add pages and layouts under `app/` according to the service's needs. The starter does not impose a wizard, state container, or navigation model.

### Add specifications and test data

Store downloaded specifications in `openAPI/`. If the sandbox API supports seed loading, use one subfolder per API context under `openAPI/seed-data/`.
Never store production data or live credentials there.

## Production considerations

This starter handles the gateway connection boundary, not every production requirement. Before release, assess:

- user authentication and authorization
- input validation and rate limiting
- audit and observability requirements
- consent, retention, and data classification
- accessibility and localization
- retries and idempotency for write operations
- deployment secret rotation
