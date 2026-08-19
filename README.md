# Digital Birth Register

A Next.js application on Sri Lanka's Digital Integration Sandbox (DIS). It
registers a birth from hospital notification through RGD lifecycle sync, then
collects the certificate fee as a bank transfer.

OpenAPI documents in `openAPI/` are the source of truth for request and
response shapes. Seed CSVs in `openAPI/seed-data/` populate the registry and
cover steps the catalogue does not define.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3003](http://localhost:3003).

Set `DIS_CLIENT_ID` and `DIS_API_KEY` in `.env.local` from your DIS
application if you want live gateway calls. Leave them empty and the app
still runs on seed-backed mocks. Never prefix these variables with
`NEXT_PUBLIC_`.

## Journey

1. Verify parent NICs against synthetic DRP seed records (no live token flow).
2. Submit `POST /v1/births/notifications` (Birth Registration API).
3. Name the child and call `POST /v1/patients/lifecycle/birth-registration`.
4. Initiate payment with `POST /api/sandbox/initiate` (Payment Sandbox API).
5. Complete a mocked Bank of Ceylon transfer (checkout is not in the OpenAPI).

Gateway failures fall back to the in-memory seed store so the flow continues.

## Structure

- `app/` — registry, registration wizard, bank checkout
- `app/api/` — same-origin BFF Route Handlers
- `lib/dis-gateway.ts` — authenticated DIS fetch wrapper
- `lib/api-clients/` — typed clients aligned to OpenAPI paths
- `lib/seed-store.ts` — CSV load plus mock operations
- `openAPI/` — specifications and seed data

See [DESIGN.md](./DESIGN.md) for the architecture and security model.

## Commands

```bash
npm run dev
npm run lint
npm run build
npm start
```
