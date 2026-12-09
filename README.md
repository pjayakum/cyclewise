# CycleWise

A PCOS wellness web app. A short quiz suggests which of four common PCOS patterns your answers point to, then shows food, workout, and lifestyle ideas for that pattern.

**Live demo: [cyclewise-app-pi.vercel.app](https://cyclewise-app-pi.vercel.app)**

> **Health note.** CycleWise is general wellness information, not medical advice. The quiz suggests a likely pattern; it can't diagnose PCOS or its type. The quiz scoring and recommendations are a first draft written by a developer and **need review by a clinician** before real people rely on them.

## What it does

- **Quiz** (`/quiz`): 11 questions about symptoms, birth-control history, family history and blood tests. Answers are scored in the browser and never sent to a server.
- **Immediate result**: no sign-up or email. The result names the suggested type, lists the answers that led to it, and flags a possible second type when answers point two ways.
- **Pick what to see next**: the result offers Food, Workouts, Meal ideas, Lifestyle, and Tests to ask your doctor about, so users start with what they care about.
- **Thyroid check**: some thyroid symptoms look like PCOS. When answers point that way, the result suggests asking for a thyroid test.
- **Type guides** (`/types`, `/types/[slug]`): compare the four types (insulin-resistant, adrenal, inflammatory, post-pill) and read a full plan for each. The app remembers the type you chose.

## Screenshots

| Home | Quiz result |
| --- | --- |
| ![Home page: "What's driving your PCOS?" with a button to start the quiz](docs/screenshots/home.png) | ![Quiz result suggesting insulin-resistant PCOS, with the reasons and a topic picker showing food ideas](docs/screenshots/result.png) |

<details>
<summary>Quiz result on mobile</summary>

<img src="docs/screenshots/result-mobile.png" alt="The same quiz result on a phone-sized screen, showing tests to ask a doctor about" width="320">

</details>

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js 16 (App Router, React Server Components), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Backend-for-frontend | Node.js 24, Express 5 REST API, TypeScript (run natively by Node, no build step) |
| Hosting | Vercel: the web app and the BFF are two projects from this repo |
| Testing | Node's built-in test runner (`node:test`) |

## Architecture in one paragraph

The UI never imports content directly: it fetches it from a backend-for-frontend (BFF), an Express API in `bff/`. The browser only talks to Next.js, whose server components call the BFF, cache the results, and prerender every page as static HTML that refreshes hourly. The BFF owns the content and the TypeScript types that describe it; the frontend imports those types, so a change to the BFF's data shape fails type-checking in the frontend. Quiz scoring is the one piece of logic that runs in the browser, so health answers stay on the user's device.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the diagram, the reasoning behind each decision, and the trade-offs.

## Running it locally

You need Node.js 22.18 or later (the BFF runs TypeScript files directly).

```bash
npm install
npm install --prefix bff

# Terminal 1: the BFF (Express API) on http://localhost:4000
npm run dev:bff

# Terminal 2: the web app on http://localhost:3000
npm run dev
```

The web app reads the BFF's address from `CYCLEWISE_API_URL` and defaults to `http://localhost:4000`. Because pages are prerendered, `npm run build` also needs the BFF running.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Web app in development mode |
| `npm run build` / `npm start` | Production build and server (BFF must be running) |
| `npm run dev:bff` | BFF with auto-restart on file changes |
| `npm test` | Quiz-scoring unit tests |
| `npm run test:bff` | BFF route tests |
| `npm run lint` | ESLint |

## API (BFF)

| Method and path | Returns |
| --- | --- |
| `GET /api/types` | All four PCOS types with their plans |
| `GET /api/types/:slug` | One type, or `404` with `{ "error": { "status", "message" } }` |
| `GET /api/quiz` | Quiz questions, options and scoring weights |
| `GET /health` | `{ "status": "ok" }` |

Unknown routes return a JSON 404, and unexpected errors return a JSON 500 without leaking details.

## Project structure

```text
app/                  Next.js routes and UI
  page.tsx            Home: quiz introduction
  quiz/               Quiz flow and result (client component)
  types/              Type comparison and /types/[slug] detail pages
  components/         Shared UI: header/footer, logo, plan lists, persisted selection
lib/
  api.ts              Server-only client for the BFF, with caching
  quiz-scoring.ts     Pure scoring function, plus its tests
bff/                  Backend-for-frontend: Express API (its own package)
  src/app.ts          Routes and error handling (createApp, testable without a port)
  src/server.ts       Starts the server
  src/types.ts        Data contract shared with the frontend
  src/data/           PCOS type content and quiz definition
  test/               Route tests
```

## Testing

- **Quiz scoring** (`lib/quiz-scoring.test.ts`, 20 tests): each type's typical answers produce that type, mixed answers produce a second match, neutral answers produce "unclear", thyroid signs add the note, and "None of these" options clear other choices.
- **BFF** (`bff/test/`, 12 tests): each route's status codes and response shapes, the JSON 404s, and consistency of the quiz data (every option id unique, every score refers to a real type).

The UI was checked by hand and with scripted browser runs at desktop and mobile widths: keyboard navigation, focus moving to new content, and no hydration warnings. Those scripts aren't part of the repo yet; adding Playwright tests to CI is the next step.

## Accessibility

Quiz answers are real radio buttons and checkboxes in fieldsets labelled by the question. Focus moves to each new question and to the result, errors are announced, the topic buttons use `aria-pressed`, and everything works from the keyboard.

## Status and limitations

This is a portfolio project, built in December 2026. It isn't a production service and has no users or user data.

- The health content and quiz weights need clinical review.
- Content lives in TypeScript files in the BFF rather than a database; there are no accounts or saved results.
- Browser tests are not automated in CI yet.

Built with Claude Code as an AI pair programmer. I set the product direction and architecture, reviewed the changes, and can walk through any part of the code.
