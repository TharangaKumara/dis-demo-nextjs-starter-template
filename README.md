# DIS Control Console

A seed-backed operations console for GovTech Sri Lanka's Digital Integration
Sandbox (DIS). The home page provides an overview of the identity, birth
registration, and payment records supplied in `openAPI/seed-data/`.

The starter provides the secure plumbing without prescribing a service or
user journey:

- a server-only DIS gateway client
- consistent Route Handler error responses
- a reusable client-side request hook
- empty folders for API routes, typed clients, OpenAPI specifications, and
  sandbox seed data
- a responsive read-only console with search and domain views
- a server-only seed loader that reads CSV records and OpenAPI metadata

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Set `DIS_CLIENT_ID` and `DIS_API_KEY` in `.env.local` from your DIS
application. Do not prefix these variables with `NEXT_PUBLIC_` and never send
them to browser code.

## Console behavior

The dashboard is intentionally read-only. It renders local seed data on the
server and sends only the display records needed by the browser. Organization
client secrets are removed before serialization. The OpenAPI files supply the
service titles, versions, and operation summaries shown in the interface.

Live DIS operations can be added behind Route Handlers following the existing
server-only gateway pattern; the seed console does not make network requests.

## Structure

- `app/` — pages, layouts, and UI
- `app/api/` — server-side BFF Route Handlers
- `lib/dis-gateway.ts` — authenticated DIS fetch wrapper
- `lib/route-utils.ts` — consistent API error responses
- `lib/api-clients/` — typed clients grouped by API or domain
- `lib/use-api-call.ts` — optional client request state hook
- `openAPI/` — downloaded specifications
- `openAPI/seed-data/` — sandbox seed files

See [DESIGN.md](./DESIGN.md) for the architecture and security model.

## Add a DIS API

1. Subscribe your DIS application to the API.
2. Save its OpenAPI document in `openAPI/`.
3. Add a typed client in `lib/api-clients/`.
4. Add a Route Handler in `app/api/`.
5. Call only your Route Handler from browser components.

Example client:

```ts
import "server-only";
import { disFetch } from "@/lib/dis-gateway";
import { env } from "@/lib/env";

const apiBaseUrl = `${env.disGatewayBaseUrl}/your-api-context/v1.0.0`;

export function getResource(id: string) {
  return disFetch<YourResponse>(apiBaseUrl, `/resources/${id}`);
}
```

Example Route Handler:

```ts
import { handleRoute } from "@/lib/route-utils";
import { getResource } from "@/lib/api-clients/your-api";

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  return handleRoute(() => getResource(id));
}
```

Replace the placeholder names and response type with values from the API's
OpenAPI specification.

## Commands

```bash
npm run dev
npm run lint
npm run build
npm start
```
