# ScoutCode AI

**Programming Merit Badge learning companion for Scouting America Troop 99**

[Open the deployed app](https://scoutcode-ai.kelseymartinez12.workers.dev)

ScoutCode AI is a web-based learning experience designed to guide Scouts through Programming Merit Badge topics and keep their written workbook responses organized. The project also includes counselor-facing tools.

## Features

- **Six learning modules** organized around the badge coursework.
- **Workbook responses** so Scouts can record answers as they learn.
- **Scout and counselor views** with distinct workflows.
- **Counselor roster management** for organizing participants.
- **Saved code drafts** for programming practice.
- **Supabase-backed authentication and data storage**.

> **Development status:** Lessons follow the 2025 Programming merit badge requirements and pamphlet, in original wording. The Code Lab runs Python (Pyodide from a pinned CDN, inside a browser worker), HTML/CSS/JavaScript (sandboxed preview), and SQL (sql.js 1.17.0 files in `public/sql/`). No Scout code runs on the server. AI tutoring stays off. A third-party workbook PDF is not generated; counselors can print the review page. Completing the app does not award a merit badge; a counselor signs off in person.

Pyodide is loaded in the browser from `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/` and is not part of the Cloudflare Worker bundle. sql.js is MIT-licensed; its license is in `public/sql/LICENSE`.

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

## Deployment notes

Cloudflare build command: `npm run build`; deploy command: `npm run deploy`.

Build variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.

Server-side secrets: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Never expose the service-role key through a `VITE_` variable or commit credentials.

The correct Supabase schema, policies, and account setup must be configured before using real Scout information.

## Development approach

Kelsey directs the product and tests it, using AI-assisted development. The 2025 merit badge curriculum and the in-browser Python, web, and SQL Code Lab were built with **Grok Build**.
