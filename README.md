# Task List

A personal to-do list that runs on your own machine. See `CONTEXT.md` for the vocabulary and `docs/adr/` for the decisions behind the stack.

## Run it

```sh
npm install
npm run dev
```

Then open http://localhost:3000. On first start the app creates its SQLite database and applies every migration; there is no setup step.

### Where your Tasks are kept

By default the database is `data/todo.db` in the project folder, which git ignores. To keep it somewhere else, set `DATABASE_PATH`:

```sh
DATABASE_PATH=/path/to/todo.db npm run dev
```

## Develop

| Command | What it does |
| --- | --- |
| `npm test` | Vitest: the Task List module against a fresh in-memory SQLite database with the real schema |
| `npm run test:e2e` | Playwright: the running app against a throwaway database (`e2e/.tmp/`) |
| `npm run typecheck` | Generates Next's route types, then runs `tsc` |
| `npm run lint` | ESLint |
| `npm run db:generate` | Generates a Drizzle migration after changing `src/db/schema.ts` |

Run `npx playwright install chromium` once before the first end-to-end run.

## Layout

- `src/task-list/` holds the **Task List module**. It owns every rule about Tasks and takes a database handle and "today" as parameters.
- `src/db/` holds the schema, the database opener (which runs migrations) and the app's single Task List instance.
- `src/app/` holds the page and Server Actions, which call the module and contain no business logic.
- `drizzle/` holds the generated SQL migrations.
