# ScoutCode AI

**Programming Merit Badge trail for Scouts and counselors**

[Open the deployed app](https://scoutcode-ai.kelseymartinez12.workers.dev)

ScoutCode AI is a web-based learning experience designed to guide Scouts through Programming Merit Badge topics and keep their written workbook responses organized. Counselors from any troop can create their own account and manage only their own roster.

An independent learning tool. Not an official Scouting America website or product.

## Screenshots

Home, desktop and mobile:

<p>
  <img src="docs/screenshots/home-desktop.webp" alt="ScoutCode AI home page on desktop, with the vintage map background, scoutmaster compass scene, and brass compass" width="700" />
  <img src="docs/screenshots/home-mobile.webp" alt="ScoutCode AI home page on a phone" width="240" />
</p>

Scout PIN sign-in, using demo initials A.Q.:

![Scout PIN sign-in for demo Scout A.Q.](docs/screenshots/scout-pin.webp)

Scout dashboard for demo Scout A.Q.:

![Scout dashboard trail map for demo Scout A.Q.](docs/screenshots/scout-dashboard.webp)

Code Lab:

![Code Lab with a short Python program](docs/screenshots/code-lab.webp)

Counselor login:

![Counselor login page](docs/screenshots/counselor-login.webp)

Counselor roster with demo initials A.Q. and M.L.:

![Counselor roster showing demo Scouts A.Q. and M.L.](docs/screenshots/counselor-roster.webp)

Signed-in screens use fictional demo data only: Scout initials, never real names.

## Features

- **Six learning modules** organized around the badge coursework.
- **Workbook responses** so Scouts can record answers as they learn.
- **Scout and counselor views** with distinct workflows.
- **Counselor roster management** for up to 15 Scouts per counselor.
- **Scout sign-in** with a counselor roster link, initials, and a 4-digit PIN.
- **Saved code drafts** for programming practice.
- **Supabase-backed authentication and data storage**.

> **Development status:** Lessons follow the 2025 Programming merit badge requirements and pamphlet, in original wording. The Code Lab runs Python (Pyodide from a pinned CDN, inside a browser worker), standalone JavaScript (sandboxed worker), and Lua (wasmoon 1.16.0, WASM in `public/lua/`, inside a browser worker). Optional extra tabs still run HTML/CSS/JavaScript (sandboxed preview) and SQL (sql.js 1.17.0 files in `public/sql/`). No Scout code runs on the server. AI tutoring stays off. A third-party workbook PDF is not generated; counselors can print the review page. Completing the app does not award a merit badge; a counselor signs off in person.

Pyodide is loaded in the browser from `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/` and is not part of the Cloudflare Worker bundle. wasmoon is MIT-licensed; its license is in `public/lua/LICENSE`. sql.js is MIT-licensed; its license is in `public/sql/LICENSE`.

## Privacy

Counselors may store only a Scout's initials: first initial, optional middle initial, and last initial. The site displays those as `A.Q.` or `A.M.Q.`. Full names and other kid information are not collected. Internal account IDs remain the real key and stay visible to counselors so two Scouts with the same initials can be told apart.

## Screenshots

![ScoutCode AI homepage](docs/images/homepage.png)
The public homepage, signed out.

![Scout dashboard](docs/images/dashboard.png)
The Scout module list after sign-in.

![Lesson module](docs/images/lesson.png)
A lesson card from Module 1, Safety.

![Code Lab](docs/images/code-lab.png)
The Code Lab after running a short Python program.

Signed-in screens were captured from a local run with example data.

## Technology

- React, TypeScript, TanStack Start, Tailwind CSS
- Supabase for authentication and persisted data
- Cloudflare Workers for deployment
- Vite, Vitest, ESLint

## Run locally

Requires Node.js 22.12+.

```bash
npm ci
cp .env.example .env
# Configure your own Supabase environment values
npm run dev
```

Useful checks: `npm run typecheck`, `npm test`, `npm run build`, `npm run deploy:check`.

Turnstile is skipped in local development when `TURNSTILE_SECRET` is unset, and in tests via `TURNSTILE_SKIP=1`.

## Counselor accounts

`/setup` now redirects to `/counselor-signup`. The first counselor and every later counselor use the same self-service form: email, password of 12+ characters, troop number/name, council, and an attestation that they are a registered Scouting America merit badge counselor or troop leader and will enter only Scout initials.

After sign-up the site shows 8 one-time recovery codes. Password reset uses those codes at `/counselor-recover` and does not send email.

Each counselor gets a roster sign-in link such as `/s/<random slug>`. Scouts open that link, tap their initials, and enter a 4-digit PIN. Counselors can copy, print, or regenerate the link in Settings.

## Deployment notes

Cloudflare build command: `npm run build`; deploy command: `npm run deploy`.

Build variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_TURNSTILE_SITE_KEY`.

Server-side secrets: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET`, `SCOUT_PIN_PEPPER`. Also set `TURNSTILE_HOSTNAMES` to the production hostname, for example `scoutcode-ai.kelseymartinez12.workers.dev`. Never expose secrets through a `VITE_` variable or commit credentials.

Create a Cloudflare Turnstile widget for the production hostname, then:

```bash
npx wrangler secret put TURNSTILE_SECRET
npx wrangler secret put SCOUT_PIN_PEPPER
```

Apply `drizzle/migrations/0001_counselor_isolation_and_initials.sql` to the live Supabase project only after the owner approves it. After that migration, existing Scouts need a PIN reset before they can sign in, because the old long access codes are no longer used.

The correct Supabase schema, policies, and account setup must be configured before using real Scout information.

## Development approach

Kelsey directs the product and tests it, using AI-assisted development. The 2025 merit badge curriculum and the in-browser Python, JavaScript, and Lua Code Lab were built with **Grok Build**.
