# CycleWise architecture

This document explains how CycleWise is put together, why, and what each choice costs. For setup and features, see the [README](README.md).

## Overview

```mermaid
flowchart LR
    Browser["Browser<br/>(React client components:<br/>quiz flow, type selector)"]
    Next["Next.js server<br/>(Server Components,<br/>lib/api.ts, 'use cache')"]
    BFF["BFF: Express API<br/>(/api/types, /api/quiz)"]
    Data[("Content<br/>bff/src/data/*.ts")]

    Browser -- "HTML + RSC payload" --> Next
    Next -- "fetch, server-side only" --> BFF
    BFF --> Data
```

There are two deployable parts:

- **`bff/`**: the backend-for-frontend, an Express 5 REST API. It owns the content (the four PCOS types and the quiz) and the TypeScript types describing it.
- **The Next.js app** (repo root): renders the pages. It's the only thing the browser talks to.

## Decision 1: A backend-for-frontend (BFF)

The UI never imports content directly. It gets everything from the BFF, an API designed for this one frontend: its endpoints return exactly what the pages need. Next.js Server Components call it through [`lib/api.ts`](lib/api.ts) on the server, turn the data into HTML, and send that to the browser, so the browser never calls the BFF or learns its address.

**Why:**
- The UI depends on an API contract, not on where the data lives. Today the content is in TypeScript files; it could move to a database, a CMS, or downstream services (for example, a clinical content service) by changing only the BFF.
- The BFF is the one place to add authentication, rate limiting, or aggregation of several backend services, without touching the UI.
- Fetching on the server means pages arrive as finished HTML: fast first paint and good SEO, with no loading spinners for content.

**Why a separate Express service instead of Next.js route handlers?** It keeps data and rules (what each type is, how the quiz scores) apart from presentation. The BFF can be tested on its own, deployed and scaled on its own, and reused by another client, such as a mobile app.

**Why the folder is `bff/`, not `api/`:** Vercel treats a top-level `api/` folder as serverless functions. With the Express package in `api/`, the web deployment also published every file in it (tests included) as stray URLs. The routes themselves are still under `/api/...`.

**Cost:** two deployments instead of one, and the web build depends on the BFF being up (see Decision 3).

## Decision 2: The BFF owns the data contract

[`bff/src/types.ts`](bff/src/types.ts) defines `PcosType`, `Quiz`, `QuizOption` and the error shape. The frontend imports these with `import type`, which is erased at compile time, so no BFF code ships to the browser.

**Why:** if the BFF renames a field, the frontend fails type-checking instead of breaking at runtime.

**Cost:** it works because both parts live in one repository. If the BFF moved to its own repository, the next step would be an OpenAPI description with generated client types.

Styling is deliberately **not** part of the contract. The BFF returns content only; [`lib/pcos-type-styles.ts`](lib/pcos-type-styles.ts) maps each type id to its colours in the frontend.

## Decision 3: Prerendered pages, cached BFF calls

Every page is prerendered at build time. The data functions in `lib/api.ts` use Next.js's `"use cache"` directive with `cacheLife("hours")`:

```ts
export async function getPcosTypes(): Promise<PcosType[]> {
  "use cache";
  cacheLife("hours");   // refresh in the background after an hour
  cacheTag("pcos-types");
  ...
}
```

- At build time, the BFF is called once per piece of data, and the result is baked into static HTML.
- After an hour, the next visitor still gets the cached page instantly while Next.js fetches fresh data in the background.
- The `cacheTag` names allow targeted invalidation later (for example, after a content edit) without a rebuild.
- `generateStaticParams` asks the BFF for all type slugs, so `/types/adrenal` and the others are built ahead of time.

**A bug this design caught.** At first, `fetch` in `lib/api.ts` used the default options. Next.js then *also* stored each API response in its own fetch cache on disk (`.next/cache/fetch-cache`), which survives rebuilds. After the quiz content changed, a fresh build still showed the old quiz. The fix was `fetch(url, { cache: "no-store" })`, so `"use cache"` is the only caching layer and there's one place to reason about freshness.

**Cost:** `next build` needs the BFF running. In deployment, the BFF is deployed first and the web app points at it with `CYCLEWISE_API_URL`.

**Errors:** if the BFF can't be reached, the client throws a message naming the URL and how to start it. A missing type returns `null`, which the page turns into the 404 page with `notFound()`.

## Decision 4: Quiz scoring runs in the browser

The quiz definition (questions, options, point weights) comes from the BFF. The scoring itself, [`lib/quiz-scoring.ts`](lib/quiz-scoring.ts), is a pure function that runs in the browser.

**Why:** the answers are health information. Scoring on the device means they're never sent, logged, or stored on a server, which removes a whole category of privacy risk. It's the one deliberate exception to "the browser only renders what the server sends".

How scoring works:

1. Each option can add points to one or more types. Blood test results weigh most (4), specific signs 3, common but less specific signs 1–2. Some options subtract points: for example, irregular cycles *before* the pill count against post-pill.
2. Each type's **strength** is its points divided by the most points that type could get. Without this, types with more related questions would win more often.
3. The strongest type is the match. Below a strength of 0.2 (`MIN_STRENGTH`), the result is "unclear" instead of a weak guess.
4. A runner-up within 60% of the top type (`SECONDARY_RATIO`) is shown as a possible second type.
5. Thyroid signs don't score any type. They add a note suggesting a thyroid test.
6. Each scoring option carries a plain-language `reason`, so the result can say *why* it suggested a type.

Because it's a pure function (data in, result out, no React), it's covered by fast unit tests without a browser.

**Cost:** the weights are visible to anyone who reads the BFF's response. That's acceptable here: they aren't secret, and transparency suits health content. The weights themselves are a first draft and need clinical review.

## Decision 5: Remembering the chosen type without a flash

On `/types`, the chosen card is a styled radio button. The selection is saved in `localStorage` (key `cyclewise:pcos-type`); the quiz result saves its match there too.

The difficulty is restoring it. The page is prerendered without knowing the choice, so restoring it in a normal `useEffect` would show the default card for a moment, then jump. [`PersistedRadioGroup`](app/components/persisted-radio-group.tsx) avoids that:

- An **inline script** placed right after the radios runs while the HTML is parsed, before first paint, and checks the saved radio.
- A **layout effect** does the same for client-side navigations, where the inline script doesn't run.
- The radios stay uncontrolled, and CSS (`:checked`, `:has()`) drives the selected styling and which preview shows. The whole selector renders on the server; the client code only saves and restores.

Stored values are checked against the list of real type ids before use, and storage errors (blocked or full storage) are caught, so the selector still works without storage.

## Decision 6: Accessibility as part of the design

- Quiz answers are native radio buttons and checkboxes inside a `fieldset` labelled by the question heading (`aria-labelledby`), so screen readers announce the question with the choices.
- After each step, focus moves to the new question's heading, and to the result heading at the end, so keyboard and screen-reader users aren't left on a button that no longer exists.
- Submitting without an answer shows an error in a `role="alert"` region.
- The result's topic buttons use `aria-pressed` and `aria-controls`, and focus moves to the opened topic.
- Next.js keeps recently visited pages mounted but hidden, so element ids are prefixed with the type slug to stay unique.

## Deployment

Both parts deploy to Vercel as two projects built from this one repository:

| Project | Root directory | What Vercel does |
| --- | --- | --- |
| BFF | `bff` | Detects Express and runs the app exported by `src/app.ts` as one serverless function |
| Web app | `./` | Builds Next.js; `CYCLEWISE_API_URL` points at the BFF's production domain |

Every push to `main` redeploys both. The BFF has to be reachable when the web app builds, because pages are prerendered from its data. If BFF content changes without a web deploy, pages pick it up within an hour (Decision 3).

Two details were found by running Vercel's build locally before the first deploy, rather than by a failing production deploy:

- Vercel compiles the BFF's TypeScript to JavaScript but kept the `.ts` import paths, which would have crashed at runtime. `rewriteRelativeImportExtensions` in `bff/tsconfig.json` fixes this.
- A top-level `api/` folder is treated as serverless functions, which is why the BFF lives in `bff/`.

## Testing strategy

| What | How | Why there |
| --- | --- | --- |
| Quiz scoring | `node:test` unit tests on the pure function | The riskiest logic: a wrong result is a wrong health suggestion |
| BFF routes | `node:test` calling `createApp()` on a random port | Status codes, JSON shapes, and error handling |
| Quiz data | Tests over the quiz definition | Unique ids, scores only for real types, every scoring option has a reason |
| UI | Scripted browser runs (not yet in the repo) | Keyboard flow, focus, hydration, mobile layout |

`createApp()` is separate from `server.ts` (which only calls `listen`) so tests can start it on a random free port, and pass in other data when a test needs it. `app.ts` also default-exports one app instance, which is what Vercel runs as a serverless function; locally, `server.ts` calls `listen` instead.

## What I'd do next

- **Clinical review** of the quiz weights and the content, before anything else.
- **Playwright tests in CI** for the quiz flow, run against both the BFF and the web app.
- **Content in a database or CMS**, with the cache tags used to refresh pages when content changes.
- **OpenAPI** for the BFF, generating the client types instead of importing them across folders.
- **Observability**: structured logging and request ids in the BFF.
