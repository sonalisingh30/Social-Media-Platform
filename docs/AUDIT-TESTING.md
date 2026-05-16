# Test infrastructure audit — Issue 4

## Findings

- **Isolation:** All API unit tests shared a single `:memory:` libsql URL per worker, which can leak state under parallel runs. Fixed with per-worker file DB paths and `pool: "forks"`.
- **Coverage gaps:** Credential security and query-performance regressions had no automated checks — added `auth.security.test.ts` and `feed.performance.test.ts`.
- **Helpers:** `tests/helpers.ts` centralizes fixtures; query counting exported via `tests/query-counter.ts` for performance assertions.
- **E2E:** Client Playwright suites depend on a running API; root `test:e2e` script starts API and waits for `/health`.

## Handler error-path coverage

Several gRPC handlers return `{ success: false, error }` instead of throwing; unit tests cover happy paths in `apps/api/src/grpc/handlers/__tests__/`. Further error-path tests can follow the same patterns as `auth.handler.test.ts`.
