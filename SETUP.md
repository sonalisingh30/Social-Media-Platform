# Developer setup

## Requirements

- Node.js **20.19+** or **22.12+** (required by Vite 7)
- pnpm **9.15** (`corepack enable && corepack prepare pnpm@9.15.0 --activate`)

## First-time setup

```bash
pnpm install
pnpm run proto:generate
pnpm run db:migrate
pnpm run db:seed
```

## Run locally

```bash
pnpm run dev
```

| App | URL |
|-----|-----|
| User | http://localhost:3000 |
| Admin | http://localhost:3002 |
| API health | http://localhost:3001/health |

## Test accounts

- `alice@test.com` / `password123`
- `admin@chirp.com` / `admin123` (README admin account)
- `admin@chirp.test` / `admin123` (admin app E2E tests)

## Environment

Copy `.env.example` values if present, or set:

- `GRPC_JWT_SECRET` — API JWT signing (min 32 chars)
- `SESSION_SECRET` — cookie session encryption (user app)
- `GRPC_API_HOST` — default `localhost:50051`

## Common commands

```bash
pnpm run typecheck   # TypeScript
pnpm run lint        # Biome
pnpm run test:unit   # Vitest
pnpm run build       # Production build
```

Pre-commit runs lint + typecheck on staged packages. CI runs the full pipeline on pull requests.
