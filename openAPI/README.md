# OpenAPI specifications

Place the OpenAPI document for each subscribed DIS API in this directory.
Download specifications from the DIS Developer Portal and treat them as the source of truth for paths, methods, parameters, and response shapes.

Suggested naming:

```text
openAPI/
  <api-context>.yaml
  seed-data/
```

When adding or updating a specification:

1. review its API context and version
2. generate or update TypeScript types if your project uses a generator
3. keep the typed client in `lib/api-clients/` aligned with the document
4. verify the operation against the sandbox before building the interface

Do not add credentials, production payloads, or personal data to this folder.
See [`seed-data/README.md`](./seed-data/README.md) for test-data guidance.
