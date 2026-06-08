# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A take-home assessment scaffold (React 18 + Vite, no TypeScript). The starting state is intentionally empty — `src/App.jsx` only renders `<div>Ready.</div>`. The candidate builds a credit-operations dashboard from this baseline. There is a hard **2-hour time limit from the first commit**, and frequent commits are explicitly evaluated.

## Commands

```bash
npm install          # once
npm run dev          # Vite dev server (default :5173)
npm run api          # json-server on :3001 — must run alongside dev
npm run build        # production build to dist/
```

`dev` and `api` need to run in parallel — the React app fetches from `http://localhost:3001`. There is no test runner, linter, or formatter configured; adding one consumes time from the 2-hour budget.

## Data model

The json-server in `data.json` exposes a relational shape that's central to the UI. Everything hangs off `assessments`:

```
businesses (1) ─── (many) assessments ──┬── (1) creditReports     [score, riskBand, isThinFile]
                                        ├── (1) bankStatements    [totalCredits, totalDebits, monthsAnalysed]
                                        └── (many) scoreItems     [category, score 0–100]
```

Endpoints (all GET):

```
/businesses           /businesses/:id
/assessments          /assessments?businessId=:id
/creditReports?assessmentId=:id
/bankStatements?assessmentId=:id
/scoreItems?assessmentId=:id
```

Rendering a single business view typically requires 4–5 sequential or parallel fetches. Plan the fetching strategy (parallel `Promise.all`, a small data-loading hook, etc.) before wiring components.

### Edge cases the seed data forces you to handle

- **Pending assessments** (e.g. business 5 / assessment 105): `creditReports.score`, `riskBand`, `bankStatements.*`, and `scoreItems` are all `null` or absent. Components must not assume a score exists.
- **Thin file** (`isThinFile: true`, e.g. assessment 102): credit report exists but is unreliable — surface this in the UI.
- **Score scales differ**: `creditReports.score` is 300–850 (credit-bureau style); `scoreItems.score` is 0–100 (category breakdown). Don't conflate them.
- **Score categories** are a fixed vocabulary in the seed: *Payment History*, *Credit Utilisation*, *Business Age*, *Cash Flow*. Don't hardcode beyond what the data provides — but the categories are stable enough that a breakdown chart can rely on them.

## Styling

`src/brand.css` is the design source of truth and already imported via `index.html`. It defines CSS custom properties (`--color-primary` `#0F253B`, `--color-surface`, `--font-sans`, etc.) and resets margins/padding/box-sizing globally. Use these tokens rather than introducing a UI library or new colors — staying consistent with the brand is part of what's evaluated. The brand font is Proxima Nova with Montserrat as the loaded fallback.

## What "good" looks like here

From the README: the team wants to see judgment, not pixel-perfection. The reviewer specifically watches:

- Commit history (cadence and message quality matter as a signal of how the work was sequenced)
- How AI tools were used — *not* whether they were used. Working without AI is treated as a negative signal.
- Decisions: which businesses need attention, how the score breaks down, how thin/missing data is communicated to the analyst

Prefer building working vertical slices (list → detail → breakdown) over a partially-styled wide surface.

## Submission

Private repo on the candidate's personal GitHub with `neil-lula` invited, plus a 5–10 min screen recording. Do not push to a shared/origin remote on the candidate's behalf.
