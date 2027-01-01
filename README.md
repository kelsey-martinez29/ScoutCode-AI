# ScoutCode AI

**Free, independent learning site for the Programming merit badge**

[Open the deployed app](https://scoutcode-ai.kelseymartinez12.workers.dev)

ScoutCode AI is a free, independent learning site for the Scouting America Programming merit badge. It is not an official Scouting America product.

Scouts work through six modules mapped 1:1 to the badge requirements, one question at a time. The in-browser Code Lab runs Python, JavaScript, and Lua. Module 5 teaches all three languages: each Scout writes, debugs, demonstrates, and explains a program in Python, JavaScript, and Lua.

Counselors from any troop can sign up on their own. Each counselor can keep up to 15 Scouts, and each roster stays isolated. The site is privacy-first: Scouts are stored by initials only, with an optional middle initial. A Scout signs in by opening their counselor's roster link, tapping their initials, and entering a 4-digit PIN.

Counselors do real sign-offs. The roster shows Last active and Current page. The look is a vintage map theme.

An independent learning tool. Not an official Scouting America website or product.

## Screenshots

Home, desktop and mobile:

| Desktop | Mobile |
| --- | --- |
| ![ScoutCode AI home page on desktop, with the vintage map background, scoutmaster compass scene, and brass compass](docs/screenshots/home-desktop.webp) | ![ScoutCode AI home page on a phone](docs/screenshots/home-mobile.webp) |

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

- **Six modules** mapped 1:1 to the Programming merit badge requirements, one question at a time.
- **Workbook responses** so Scouts can record answers as they learn.
- **In-browser Code Lab** for Python, JavaScript, and Lua. Module 5 covers all three languages.
- **Counselor self-signup** for any troop, with isolated rosters of up to 15 Scouts.
- **Scout sign-in** with a counselor roster link, initials, and a 4-digit PIN.
- **Counselor sign-offs**, with Last active and Current page on the roster.
- **Privacy-first records**: Scouts are stored by initials only, with an optional middle initial.
- **Vintage map theme** across the Scout and counselor pages.
- **Saved code drafts** for programming practice.

> **Development status:** Lessons follow the 2025 Programming merit badge requirements and pamphlet, in original wording. The Code Lab runs Python (Pyodide from a pinned CDN, inside a browser worker), standalone JavaScript (sandboxed worker), and Lua (wasmoon 1.16.0, WASM in `public/lua/`, inside a browser worker). Optional extra tabs still run HTML/CSS/JavaScript (sandboxed preview) and SQL (sql.js 1.17.0 files in `public/sql/`). No Scout code runs on the server. AI tutoring stays off. A third-party workbook PDF is not generated; counselors can print the review page. Completing the app does not award a merit badge; a counselor signs off in person.

Pyodide is loaded in the browser from `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/` and is not part of the Cloudflare Worker bundle. wasmoon is MIT-licensed; its license is in `public/lua/LICENSE`. sql.js is MIT-licensed; its license is in `public/sql/LICENSE`.

## Privacy

Counselors may store only a Scout's initials: first initial, optional middle initial, and last initial. The site displays those as `A.Q.` or `A.M.Q.`. Full names and other kid information are not collected. Internal account IDs remain the real key and stay visible to counselors so two Scouts with the same initials can be told apart.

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
