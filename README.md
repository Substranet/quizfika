# Quizfika

Quizfika is a small trivia break: pick a category and a difficulty, answer ten questions, and land on the leaderboard. The name is a play on Swedish *fika*.

The app is a Next.js (App Router) project. Scores are checked on the server. The Swedish site (`NEXT_PUBLIC_SITE_LOCALE=sv`, the default) plays from a bundled bank of Swedish questions. Open Trivia DB stays in the code for a future English site (`NEXT_PUBLIC_SITE_LOCALE=en`), together with the smaller English fallback bank.

The earlier ClassQuiz-based Quizfika is preserved on the [`classquiz-legacy`](https://github.com/Substranet/quizfika/tree/classquiz-legacy) branch and the `classquiz-legacy` tag. This tree is the Next.js app.

## Architecture

```text
Browser
  │  category, difficulty, one answer at a time
  ▼
Next.js route handlers  (/api/auth/*, /api/quiz/*, /api/leaderboard, /api/history)
  │  session cookie, Prisma
  ▼
SQLite locally  ──or──  Postgres when DATABASE_URL is a postgres URL
```

- **UI.** React client pages for the home setup, the quiz, results, the leaderboard, and history. English and Swedish copy lives in `lib/messages.ts`. The live site shows one language, chosen by `NEXT_PUBLIC_SITE_LOCALE` (default `sv`). Dark mode is a class on `<html>`.
- **Play loop.** `POST /api/quiz/start` builds a ten-question quiz and stores the correct answers. The browser receives one question at a time, without the answer. `POST /api/quiz/[id]/answer` grades that choice, using the server clock for the speed bonus, then returns the next question or marks the quiz complete.
- **Questions.** On the Swedish site, `buildQuiz` uses only `data/bank/sv` (at least 30 questions for every category and difficulty). On the English site, `lib/opentdb.ts` calls Open Trivia DB (5 second timeout) and fills a short response from the English bank in `data/bank`.
- **Accounts.** Email and a bcrypt password, or a guest nickname. The session is a random token in an HTTP-only cookie; only its SHA-256 hash is stored. A guest who creates an account keeps the same user row, so the scores stay.
- **Scores.** Easy 100, medium 150, hard 200, plus a speed bonus (up to 50 / 75 / 100) when the 20 second timer is on. Untimed games keep the base points only. The client never sends a score.

Categories map to Open Trivia DB like this: General knowledge 9, Science & Nature 17, History 23, Sports 21. Entertainment picks one of Books, Film, Music, Television, or Video Games for that quiz.

## Project structure

```text
app/                 pages and route handlers
components/          header, quiz, results, leaderboard, forms
data/bank/           Swedish question bank, plus the English fallback
lib/                 scoring, auth, OpenTDB, Prisma helpers
prisma/              schema, migration, seed
scripts/             provider switch and database setup
```

## Run locally

Requirements: Node.js 22.

```bash
cp .env.example .env
npm install
npm run db:setup
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo account after seeding:

- email: `demo@quizfika.app`
- password: `fika1234`

Useful scripts:

| Script | What it does |
| --- | --- |
| `npm test` | Scoring and question-bank tests |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run db:migrate` | Create a new SQLite migration while developing |
| `npm run db:seed` | Upsert the demo account |

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | `file:./dev.db` for SQLite, or a `postgresql://` URL |
| `SEED_ON_BOOT` | no | Set to `true` in Docker to run the demo seed on startup |
| `NEXT_PUBLIC_SITE_LOCALE` | no | `sv` (default) or `en`. Swedish uses the Swedish bank only. English may call Open Trivia DB. |
| `SITE_PASSWORD` | no | When set and non-empty, HTTP Basic Auth closes the whole site until you remove it. |
| `SITE_USER` | no | Optional username for that gate. When unset or empty, any username is accepted. |

See `.env.example`. With `SITE_PASSWORD` set, every route except `/api/cron/*` asks for the password, and responses include `X-Robots-Tag: noindex`. A missing or wrong password is `401` with the body `Quizfika är inte öppen än.` Clear `SITE_PASSWORD` (or set it to empty) and restart to open the site. `/api/cron/*` is left to its own `CRON_SECRET` check. The Docker health check calls `/api/health` without this password, so a container with the gate on is reported unhealthy.

## Switch to hosted Postgres

Change one line, then push the schema:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST/quizfika?sslmode=require"
npm run db:setup
```

`scripts/sync-provider.mjs` rewrites the Prisma datasource provider to `postgresql` when the URL starts with `postgres://` or `postgresql://`. SQLite migrations are not applied to Postgres; `db:setup` uses `prisma db push` there instead. For a local Postgres, `docker compose up -d` starts one on port 5432 (`quizfika` / `quizfika`).

Switching back to SQLite is the same idea: set `DATABASE_URL="file:./dev.db"` and run `npm run db:setup` again. That rewrites the provider back to `sqlite`.

## Deploy on Vercel

1. Push the repository and import it in Vercel.
2. Create a Postgres database (Neon or Vercel Postgres) and set `DATABASE_URL` to its connection string.
3. Leave the build command as `npm run build`. The build syncs the Prisma provider and runs `prisma db push` when the URL is Postgres.
4. Deploy. The demo seed does not run on Vercel unless you execute `npm run db:seed` yourself against that database.
5. To keep the site closed to the public, set `SITE_PASSWORD`. Remove it when the site should be open.

SQLite is not a fit for Vercel’s filesystem. Use Postgres there.

## Docker

```bash
docker build -t quizfika .
docker run --rm -p 3000:3000 -v quizfika-data:/data -e SEED_ON_BOOT=true quizfika
```

The container listens on port 3000 and stores SQLite at `/data/quizfika.db`. To use Postgres instead, pass `DATABASE_URL` and skip the volume.

## Tests

```bash
npm test
```

The tests cover the score formula (including the speed bonus and untimed play), HTML entity decoding, and that every category and difficulty can deal a 10-question local quiz.

## Known limits

- The Swedish site is Swedish only. English copy and Open Trivia DB remain for `NEXT_PUBLIC_SITE_LOCALE=en`.
- Open Trivia DB allows roughly one request every few seconds from an IP. Extra quizzes fall back to the local bank.
- Guest scores stay on that guest until they create an account in the same browser. Signing in to a different account does not merge the guest history.
- Login rate limits are kept in memory, so they reset when the server process restarts and are not shared across multiple instances.
