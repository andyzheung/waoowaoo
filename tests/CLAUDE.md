# tests/ - Test Suite

Framework: **Vitest** (config at `vitest.config.ts`)

## Directory Layout

| Directory | Purpose |
|-----------|---------|
| `unit/` | Unit tests: individual functions, helpers, worker logic |
| `integration/` | Integration tests: API contracts, provider chains, task workflows |
| `contracts/` | Contract tests: API schema validation, requirements matrix |
| `concurrency/` | Concurrency tests: billing race conditions, task locking |
| `regression/` | Regression test cases for known bugs |
| `system/` | System-level end-to-end tests |
| `fixtures/` | Test data and mock objects |
| `helpers/` | Shared test utilities |
| `setup/` | Test environment setup (Vitest globalSetup) |

## Running Tests

```bash
npm run test:all         # Full regression suite
npx vitest run           # Run all tests once
npx vitest run <path>    # Run specific test file
npx vitest --watch       # Watch mode
```

## Conventions

- Test files: `*.test.ts` co-located or in matching `tests/` subdirectory
- Use real database connections for integration tests, not mocks
- Billing tests require `BILLING_TEST_BOOTSTRAP` env flag
- Contract tests validate API routes match their Zod schemas
- Guard scripts (`npm run check:*`) complement tests with static analysis
- Do not mock AI providers in integration tests; use recorded fixtures
