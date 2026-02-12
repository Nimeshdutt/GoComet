# Gaming Leaderboard (Minimal Scaffold)

This repo provides a minimal, production-minded scaffold for a Gaming Leaderboard System using Express + Prisma + Redis + Postgres, a simple Next.js frontend skeleton, Docker Compose, and a load simulation script.

Quick start (local with Docker):

1. Start infra:

```bash
docker-compose up -d --build
```

2. Generate Prisma client and migrate (run inside the container or locally with a running Postgres):

```bash
npm run prisma:generate
npm run prisma:migrate
npm run seed
```

3. Start dev server:

```bash
npm run dev
```

4. Run the load simulator:

```bash
python3 simulate.py
```

Notes:

- New Relic is included as a dependency; set `NEW_RELIC_LICENSE_KEY` and add an import to `src/index.ts` if you want runtime monitoring.
- The seed script uses modest defaults (1000 users) — adjust via `SEED_USERS` and `SEED_SESSIONS` env vars.
