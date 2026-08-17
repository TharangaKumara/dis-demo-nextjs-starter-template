# Sandbox seed data

Use this directory for non-sensitive test data that must be loaded into a DIS API sandbox.

Create one folder per API context:

```text
seed-data/
  <api-context>/
    README.md
    <resource>.csv
```

In each API folder, document:

- the expected file and column names
- the required load order
- relationships between files
- safe test values that exercise important response states
- the portal or process used to load the data

Sandbox stores can be application-scoped and isolated. Editing files in this repository does not update a live sandbox; load them through the supported DIS workflow.

Use synthetic data only. Never commit production records, personal data, access tokens, client IDs, or API keys.
