This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## tRPC + Postgres (Prisma) Setup

This project now uses tRPC and a Postgres database (via Prisma) to persist tournaments.

### Prerequisites

- Postgres database available and reachable
- `DATABASE_URL` configured in a `.env` file (see `.env.example`)

### Install & Generate

```
pnpm install
# Approve Prisma build scripts if prompted by pnpm
pnpm approve-builds @prisma/client prisma

# Generate Prisma Client
pnpm prisma generate
```

### Create DB Schema

Run initial migration after setting `DATABASE_URL`:

```
pnpm prisma migrate dev --name init
```

If you already migrated before and are adopting foreign keys in `Match` now, run another migration:

```
pnpm prisma migrate dev --name match-fks
```

After switching to Prisma enums for `Tournament.type/status` and `Match.id` as `cuid()`, run:

```
pnpm prisma migrate dev --name enums-and-cuid
```

### Run local Postgres with Docker

To start a local Postgres using defaults from `.env.example` (or your `.env`) and a persistent Docker volume:

```
pnpm db:up
```

This will create/run a container named `tabletennis-postgres` (configurable via `PG_CONTAINER_NAME`) and expose port `5432` (configurable via `PG_PORT`). It also prints a ready-to-use `DATABASE_URL`.

To stop and remove the container and its volume:

```
pnpm db:down
```


### Development

```
pnpm dev
```

### Where things live

- `prisma/schema.prisma`: DB models for Tournament, Player, Match
  - Also includes Auth.js (NextAuth) models and `Tournament.ownerId` for ownership
- `src/server/db.ts`: Prisma Client singleton
- `src/server/api/*`: tRPC routers and app router
- `src/app/api/trpc/[trpc]/route.ts`: Next.js tRPC API route
- `src/trpc/*`: tRPC React client and provider
- UI now calls tRPC for create/list/detail and match updates

### Authentication (Auth.js + Prisma)

This app uses Auth.js (NextAuth) with the Prisma adapter. To enable it:

1. Add env vars (Discord OAuth):

```
NEXTAUTH_SECRET=your-long-random-string
DISCORD_ID=your-discord-client-id
DISCORD_SECRET=your-discord-client-secret
```

2. Run migrations to add auth + ownership tables:

```
pnpm prisma migrate dev --name auth-and-ownership
pnpm prisma generate
```

3. Start the app and sign in via Discord. Only the tournament owner can create, edit, or delete their tournaments.

