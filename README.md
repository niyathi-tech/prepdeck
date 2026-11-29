# PrepDeck

![CI](https://github.com/niyathi-ramesh/prepdeck/actions/workflows/ci.yml/badge.svg)

An interview-prep notebook. Write notes by topic, turn the key points into flashcards, and review them on a spaced-repetition schedule that adapts to how well you remember each card.

I built it for my own interview preparation, and I use it every day.

> **Status:** Day 1 — project skeleton, database schema, scheduling algorithm with tests, CI.

## Features (roadmap)

- [x] Database schema: users, topics, notes, cards, reviews
- [x] Spaced-repetition scheduler (simplified SM-2) with unit tests
- [x] CI: lint, type check, tests and build on every push
- [ ] Email/password auth with httpOnly cookie + demo login
- [ ] Nested topics (JavaScript → Closures)
- [ ] Markdown notes with live preview and code highlighting
- [ ] Flashcards, including "make card from selected text"
- [ ] Daily review session (Again / Hard / Good / Easy, keyboard shortcuts)
- [ ] Dashboard: cards due, streak, mastery per topic
- [ ] Search across notes and cards
- [ ] Public read-only decks with share links
- [ ] Mock interview mode
- [ ] AI-generated flashcard drafts from a note

## Tech stack

| Layer    | Choice                                                         |
| -------- | -------------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, Tailwind |
| Backend  | Node, Express 5, TypeScript, Zod                               |
| Database | PostgreSQL (Neon) via Prisma                                   |
| Testing  | Vitest (unit), Playwright (end-to-end, planned)                |
| CI       | GitHub Actions                                                 |
| Hosting  | Vercel (client), Render (API), Neon (database)                 |

## Project structure

```
prepdeck/
├── client/                 React app (Vite)
│   └── src/
│       ├── App.tsx
│       └── lib/api.ts      fetch wrapper (sends auth cookie)
├── server/                 Express API
│   ├── prisma/
│   │   └── schema.prisma   data model
│   └── src/
│       ├── app.ts          middleware + routes
│       ├── env.ts          validated environment variables
│       ├── db.ts           Prisma client
│       └── lib/sm2.ts      spaced-repetition scheduler (+ tests)
└── .github/workflows/ci.yml
```

## How the scheduler works

Each card stores an `ease` (starts at 2.5), an `intervalDays` and a `repetitions` count. After each review:

| Rating | Next review                                       | Ease  |
| ------ | ------------------------------------------------- | ----- |
| Again  | in 10 minutes; streak resets                      | −0.20 |
| Hard   | current interval × 1.2 (at least 1 day)           | −0.15 |
| Good   | 1 day → 3 days → interval × ease                  | —     |
| Easy   | like Good × 1.3 (and at least one more day)       | +0.15 |

Ease never drops below 1.3. The scheduler is a pure function (`server/src/lib/sm2.ts`), which keeps it easy to test and to reason about.

## Getting started

**Requirements:** Node 22+, a free [Neon](https://neon.com) Postgres database.

```bash
git clone https://github.com/niyathi-ramesh/prepdeck.git
cd prepdeck
npm install

# Environment variables
cp server/.env.example server/.env          # paste your Neon connection string + a JWT secret
cp client/.env.example client/.env.local

# Create the database tables
npm run db:migrate --workspace server -- --name init

# Run API (http://localhost:4000) and client (http://localhost:5173)
npm run dev
```

Open http://localhost:5173. The status card should show **API online** and **Database connected**.

## Scripts

| Command             | What it does                          |
| ------------------- | ------------------------------------- |
| `npm run dev`       | API + client in watch mode            |
| `npm test`          | Unit tests                            |
| `npm run lint`      | ESLint (client + server)              |
| `npm run typecheck` | TypeScript checks                     |
| `npm run build`     | Production builds                     |

## Decisions and trade-offs

- **Postgres over MongoDB:** the data is relational (users → topics → notes → cards → reviews), and stats like streaks and mastery are simple SQL aggregations.
- **Own SM-2 implementation instead of a library:** it's about 60 lines, fully tested, and I can tune it (e.g. the 10-minute relearn step).
- **Review log table:** every review is stored, so stats are derived from history instead of being kept as counters that can drift.
- **Cookie-based auth (planned):** an httpOnly cookie keeps the token away from JavaScript, which reduces XSS risk compared to localStorage.
