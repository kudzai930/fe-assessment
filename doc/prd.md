# PRD — Credit Operations Dashboard

Derived from [`spec_doc.md`](./spec_doc.md). Where the spec is more precise (precedence tables, helper edge-cases, commit plan), defer to it — this PRD captures the user-facing intent, decisions, and test strategy without re-litigating settled choices.

---

## Problem Statement

A Lula credit analyst opens the dashboard with a queue of business credit assessments to triage. Today they have raw API endpoints — businesses, assessments, credit reports, bank statements, score items — but no interface to:

- See which businesses have been assessed at all
- Read a single business's credit score and risk band in context
- Sanity-check the score against a financial picture (cash in vs. out)
- Understand *why* the score is what it is (category breakdown)
- **Spot which businesses need attention right now** without manually opening each record

The data also has uneven quality: some assessments are still pending, some have thin credit files where the score itself is unreliable, and some show negative cash flow. The analyst needs the UI to be honest about these conditions rather than presenting incomplete data as if it were trustworthy.

---

## Solution

A single-page, desktop-only master-detail dashboard.

- **Left panel**: a list of all businesses, default-sorted so the ones that need attention sit at the top. Each row shows a colored attention indicator (Urgent / Review / clean).
- **Right panel**: when a business is clicked, the detail view populates with four stacked sections — header, score, score breakdown, financial snapshot. Pending and thin-file conditions are surfaced explicitly rather than hidden.
- **No routing, no search, no filters, no mutations** — five businesses doesn't earn those affordances within a 2-hour budget.

The synthesis-heavy capability — the attention indicator — is a single pure function applied per business so the analyst can scan the list and immediately see priorities without opening every record.

---

## User Stories

1. As a credit analyst, I want to see all assessed businesses in one list, so that I can pick up where the queue stands without API calls of my own.
2. As a credit analyst, I want each row to show a colored attention indicator, so that I can spot urgent files before I read anything else.
3. As a credit analyst, I want the list to be sorted by attention severity by default, so that the most important rows surface without me having to sort.
4. As a credit analyst, I want each row to show the business name, industry, and credit score, so that I can identify and triage at a glance.
5. As a credit analyst, I want pending assessments to render `—` for score rather than `0` or a missing cell, so that I don't confuse "not yet scored" with "scored zero".
6. As a credit analyst, I want to click a row to open its detail view, so that I can drill in without losing the list context.
7. As a credit analyst, I want the selected row to be visually distinct, so that I always know which business the detail panel refers to.
8. As a credit analyst, I want the detail panel to show the business name, registration number, industry, and assessment status, so that I can confirm I'm reading the right record.
9. As a credit analyst, I want to see the credit score as a large number alongside a risk band pill, so that I can read the headline judgment instantly.
10. As a credit analyst, I want the score plotted on a 300–850 scale bar, so that I can see where this business sits in the bureau range without doing math.
11. As a credit analyst, I want a thin-file warning to appear inside the score section when the credit file is limited, so that I don't over-trust an unreliable score.
12. As a credit analyst, I want to see the score broken down by category (Payment History, Credit Utilisation, Business Age, Cash Flow) as horizontal bars, so that I can understand which factors are driving the overall score.
13. As a credit analyst, I want bar colors to reflect category strength (red < 40, amber 40–65, green > 65), so that weak categories are visually obvious.
14. As a credit analyst, I want the financial snapshot to show total credits, total debits, and net flow in ZAR with South African number formatting, so that the values match the documents I review elsewhere.
15. As a credit analyst, I want a margin % derived and displayed alongside net flow, so that I can compare cash-flow health across businesses of different sizes.
16. As a credit analyst, I want a stacked bar visualising debits-vs-net-flow, so that I can sense operating-margin tightness at a glance.
17. As a credit analyst, I want negative net flow rendered in red, so that I can spot businesses bleeding cash even when their credit score looks acceptable.
18. As a credit analyst, I want to see how many months of bank statement data were analysed, so that I can weight my confidence in the cash-flow numbers.
19. As a credit analyst, I want pending assessments to render the detail panel with explicit muted "not yet available" copy in the score, breakdown, and financial sections, so that I know the assessment is in progress rather than failed.
20. As a credit analyst, I want a per-section error block with a Retry button when one endpoint fails, so that a single API failure doesn't take down the whole page.
21. As a credit analyst, I want section-shaped skeleton loaders while data is fetching, so that the layout doesn't reflow as content arrives.
22. As a credit analyst, I want the initial state (no business selected) to show an empty-state prompt rather than auto-selecting a row, so that the "click to drill in" interaction is discoverable.
23. As a credit analyst, I want the attention rule precedence to be deterministic (pending → thin-file → high-risk → negative cash flow → low category → clean), so that two analysts reading the same data reach the same priorities.
24. As a credit analyst, I want each attention badge to surface a short reason (e.g. "Limited credit history", "Negative cash flow"), so that I know *why* a row is flagged without opening it.

---

## Implementation Decisions

### Modules

- **`src/api.js`** — SDK-style module, one function per endpoint (`getBusinesses`, `getAssessmentByBusinessId`, `getCreditReport`, `getBankStatement`, `getScoreItems`). Each is independently swappable and mockable.
- **`src/hooks/useBusinesses.js`** — `useQuery(['businesses'], getBusinesses)`.
- **`src/hooks/useBusinessDetail.js`** — composes the four detail fetches in parallel, keyed `['business', id, 'detail']`.
- **`src/lib/attention.js`** — pure `computeAttentionState(creditReport, bankStatement, scoreItems, assessment)` returning `{ state, reason }`. No React, no fetch.
- **`src/lib/finance.js`** — pure `computeMargin(credits, debits)`.
- **`src/lib/format.js`** — pure `formatZAR(amount)`.
- **UI**: `App.jsx` (layout + selection state), `BusinessList`, `BusinessDetail` (composed of `DetailHeader`, `ScoreSection`, `ScoreBreakdown`, `FinancialSnapshot`).

### Architectural decisions

- **No router.** Master-detail on one page; selection state held in `App.jsx` `useState`.
- **TanStack Query** owns all server state, loading, error, and retry semantics.
- **`QueryClientProvider`** mounted in `main.jsx` wrapping `<App />`.
- **shadcn/ui + Tailwind** for components, with shadcn's CSS variables bridged to the existing `src/brand.css` tokens so shadcn primitives inherit the Lula palette automatically (`--primary: 213 60% 14%` ≈ `#0F253B`, etc.). The bridge is the integration point — `brand.css` stays as the source of truth.
- **Recharts** is used for the score breakdown bars only. Not introduced anywhere else.
- **lucide-react** for icons.

### Attention precedence

First match wins. From the spec, in order:

| # | Condition | State | Reason |
|---|---|---|---|
| 1 | `assessment.status === 'Pending'` | review | "Assessment pending" |
| 2 | `creditReport.isThinFile === true` | urgent | "Limited credit history" |
| 3 | `creditReport.riskBand === 'High'` | urgent | "High risk profile" |
| 4 | `bankStatement.totalDebits >= totalCredits` | urgent | "Negative cash flow" |
| 5 | Any `scoreItem.score < 50` | review | "{Category} below threshold" |
| 6 | none of the above | clean | null |

Thin-file beats high-risk because the score itself is unreliable when the file is thin. High-risk beats negative cash flow because risk band is a synthesized signal that already accounts for multiple factors.

### State semantics

- **Pending** (business 5 / assessment 105): header renders fully with a "Pending" status pill and a Review attention badge; score/breakdown/financial sections render muted "not yet available" copy (not skeletons — this is the resolved state).
- **Thin file** (assessment 102): detail header renders normally, score section shows the yellow `AlertTriangle` warning callout, list-view badge reads **Urgent — Limited credit history**.
- **Initial load**: no auto-selection. Detail panel shows centered empty state with `<FileText />` icon and prompt.
- **Per-endpoint error**: section-scoped error block with Retry wired to TanStack Query's `refetch()`. Other sections continue to render.

### Derived metrics

- `margin % = (credits − debits) / credits`. Edge cases handled in `computeMargin`: `credits === 0` returns `pct: 0` with `isNegative` derived from debits; `null`/`undefined` inputs return `null` for the Pending case; `debits > credits` returns negative amount with `isNegative: true`.
- Currency formatting via `Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 })`. `null`/`undefined` → `'—'`.

---

## Testing Decisions

### What makes a good test here

Test the **external behavior of pure functions**. Don't test React rendering, don't test that a component "renders without crashing", and don't mock TanStack Query or fetch. A good test in this repo is one that, given inputs to a pure function, asserts the return value — the kind of test that survives any UI rewrite.

### Modules under test

| Test file | Function | Coverage |
|---|---|---|
| `src/lib/attention.test.js` | `computeAttentionState` | One test per precedence rule; at least one combination test verifying ordering (e.g. thin-file + high-risk together resolves to urgent/Limited-credit-history, not urgent/High-risk). |
| `src/lib/finance.test.js` | `computeMargin` | Positive case, negative case (debits > credits), zero credits, null inputs. |
| `src/lib/format.test.js` | `formatZAR` | Typical amount, zero, null, undefined. |

### Test seams

The seams are deliberately placed at the pure-function boundary (`src/lib/*`), not at the component or hook boundary. The API SDK and hooks are thin enough that their value is in being mockable from elsewhere, not in being tested directly.

### Prior art

None in this repo — the codebase starts empty. Vitest is added in slice 1 of the commit plan. No existing test conventions to mirror.

### What we are not testing and why

- **Components** — testing that JSX renders verifies nothing meaningful for a 2-hour build; the dev server gives faster feedback.
- **API integration** — would require either mocking `fetch` (low signal) or running json-server inside the test (setup cost too high).

---

## Out of Scope

| Excluded | Why |
|---|---|
| React Router / deep-linking | Single-page master-detail; 5 businesses doesn't earn URL routing. |
| Mobile / responsive layout | Analyst desktop tool — desktop-first only. |
| Search / filter / manual sort controls | 5 businesses; controls cost more than they earn. |
| Auto-selecting the first business on load | Hides the click-to-populate affordance. |
| Time-series / monthly trend charts | No monthly data in the seed; would require fabrication. |
| Cross-business benchmarks or industry comparisons | No comparison data in the seed. |
| Mutations / writes / forms | Read-only brief. |
| Component-level or integration tests | Setup cost too high for a 2-hour build. |
| GitHub issues per slice | Commit history is the record of work. |
| Radial gauge for credit score | Linear scale bar is more informative and avoids the generic "shadcn dashboard" look. |
| Radar chart for breakdown | Bars give precise comparison; radar is shape-only. |

---

## Further Notes

### Gaps in the spec to resolve at implementation time

- **Stacked bar with negative cash flow** — §6.4 specifies the stacked bar as `total width = credits, debits filled, net flow remaining`. When `debits >= credits`, the "net flow remaining" portion is zero or negative. Implementation choice: render the bar fully filled red and show the negative amount in the row label. Not a blocker — the row already turns red and the urgent badge fires.
- **"Below threshold" reason wording** — §7 rule 5 says reason is `"<Category> below threshold"` but doesn't specify which category to name when multiple are below 50. Implementation choice: name the *lowest-scoring* category (most informative signal). Lock this in the `attention.test.js` combination test.

### Spec/brief contradiction to confirm before submission

`spec_doc.md` §14 says "Repo: public on `kudzai930/fe-assessment`. Assessor invited as collaborator." `CLAUDE.md` (echoing the original brief) says "Private repo on the candidate's personal GitHub with `neil-lula` invited". These conflict on the public/private axis. The brief takes precedence — the repo should be **private** with `neil-lula` invited as a collaborator. Flag for confirmation before the PR opens.

### Sequencing

Build order is the tracer-bullet plan in `spec_doc.md` §13. Slice 5 (app shell with master-detail layout) is the checkpoint after which every remaining slice is independently demoable, which is the safety net if the 2-hour budget tightens.

### Branch & commits

All work on `feat/credit-dashboard`; PR opened against `main` at submission. No `Co-Authored-By` trailer in any commit.
