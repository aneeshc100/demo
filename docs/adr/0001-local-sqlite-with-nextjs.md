# Next.js with a local SQLite file: local-only by design

The app is built with Next.js (App Router, TypeScript), using Drizzle ORM over `better-sqlite3`. All data lives in one SQLite file in the project folder, and git ignores it. It is meant to run only on the owner's machine (`npm run dev` / `npm start`), and is not deployable to serverless hosts such as Vercel as it stands.

We chose this because it's a single-user demo with no accounts. A local file needs no hosted database, no credentials and no network. Next.js was picked for being mainstream rather than for its hosting story.

## Consequences

- Deploying to a serverless platform would quietly lose data: the file system there doesn't keep writes between requests. Going live means one of two things. Either move to a host with a persistent disk (a VPS, Fly.io or Railway), or swap the driver for hosted SQLite such as Turso/libSQL. Drizzle keeps the second option a driver-level change.
- There's only ever one writer (one person, one process), so SQLite's single-writer limit doesn't matter here.
