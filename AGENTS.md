<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project guidance

These instructions are editor- and model-agnostic. Any AI coding assistant
working in this repository should follow them.

## Purpose

This is a blank Next.js starter for applications built on Sri Lanka's Digital
Integration Sandbox (DIS). Keep the template generic: do not add a
service-specific journey, API, test profile, or seed dataset unless the task
explicitly requires it.

## Architecture and security

- Browser code calls same-origin Next.js Route Handlers under `app/api/`.
- Route Handlers call server-only clients under `lib/api-clients/`.
- Use `lib/dis-gateway.ts` for DIS requests and `lib/route-utils.ts` for
  normalized Route Handler responses.
- Keep `DIS_CLIENT_ID` and `DIS_API_KEY` server-side. Never expose them through
  `NEXT_PUBLIC_*`, browser bundles, logs, documentation, fixtures, or commits.
- Derive API behavior from specifications placed in `openAPI/`; do not guess
  request or response shapes.
- Preserve documented DIS gateway error codes when normalizing failures.

## Repository conventions

- Keep `app/api/.gitkeep` and `lib/api-clients/.gitkeep` until real files are
  added to those directories.
- Use synthetic, non-sensitive seed data only.
- Update `README.md`, `DESIGN.md`, and `.env.example` when setup or architecture
  changes.
- Do not edit or commit `.env.local`.

## Verification

Run `npm run lint` and `npm run build` after substantive changes.
