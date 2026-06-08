# Credit Operations Dashboard — Spec

Resolved specification for the Lula Frontend Assessment. This document is the
single source of truth for what's being built. Every decision below was reached
through a structured interrogation against the assessment brief and the seed
data shape — no hand-waving, no "we'll figure that out later."

If a question comes up during implementation that isn't answered here, the
default answer is "out of scope" (see [§14](#14-intentionally-out-of-scope)).

---

## 1. Context

**Audience**: Credit analyst at Lula reviewing business credit assessments.

**Goal**: Let the analyst (a) see which businesses have been assessed,
(b) view a business's credit score and risk profile, (c) get a sense of the
financial picture from bank statement data, (d) see how the score breaks down
across categories, and (e) **spot which businesses need attention** — the
synthesis-heavy capability and the one most likely to differentiate the
submission.

**Constraints**:
- 2 hours from first commit.
- No wireframes — judgment is being graded.
- Commit history is being graded — commit cadence matters.
- AI tool usage is expected and disclosed in the PR description.

---

## 2. Strategy

**Tracer-bullet sequencing.** Build a thin vertical slice that cuts through
every layer end-to-end (data fetching → list → detail with all four sections
in skeleton form), then iteratively deepen each section. Slice 5 (see
[§13](#13-commit-plan)) is the tracer-bullet checkpoint after which every
remaining slice is independently demoable.

Rejected alternatives:
- *Breadth at thin polish across all 5 capabilities* — risks shipping nothing
  that feels finished.
- *Depth on 2–3 capabilities, skip the rest* — risks failing the brief.

---

## 3. Architecture

| Concern | Decision |
|---|---|
| Information architecture | Master-detail single page. List on the left, detail panel on the right. |
| Routing | None. No `react-router`. With 5 businesses and a 2-hour budget, deep-linkable URLs don't earn their cost. |
| Data fetching | TanStack Query (`@tanstack/react-query`). |
| API layer | SDK-style `api.js` with one function per endpoint — each independently swappable / mockable. |
| Selection state | `selectedBusinessId` held in `App.jsx` `useState`. Everything else is server state via TanStack Query. |
| Provider | `QueryClientProvider` mounted in `main.jsx`, wrapping `<App />`. |

### API module shape

```
src/api.js
  getBusinesses()
  getAssessmentByBusinessId(businessId)
  getCreditReport(assessmentId)
  getBankStatement(assessmentId)
  getScoreItems(assessmentId)
```

### Hooks

```
src/hooks/useBusinesses.js       // useQuery(['businesses'], getBusinesses)
src/hooks/useBusinessDetail.js   // composes the four detail fetches, parallel
```

Query keys are arrays: `['businesses']`, `['business', id, 'detail']`.

---

## 4. Styling & libraries

| Library | Purpose | Reason |
|---|---|---|
| **shadcn/ui** | Components (Table, Card, Badge, Skeleton, Alert) | Polished, accessible primitives without writing them from scratch. |
| **Tailwind CSS** | Utility classes | Required by shadcn. |
| **Recharts** | Score-breakdown bars only | Declarative, plays well with React. Not used elsewhere. |
| **lucide-react** | Icons (AlertTriangle, FileText, ArrowUp, etc.) | Consistent icon system. |

### brand.css integration

`src/brand.css` already defines design tokens
(`--color-primary: #0F253B`, `--color-surface: #f5f7f9`, Montserrat font stack)
and is wired in `index.html`. It stays. shadcn's `globals.css` is configured to
**point its CSS variables at the brand tokens**, so shadcn components inherit
the brand palette automatically.

Concretely in shadcn's `globals.css`:

```css
:root {
  --primary: 213 60% 14%;       /* #0F253B */
  --background: 210 16% 97%;    /* #f5f7f9 */
  --foreground: 0 0% 10%;       /* #1a1a1a */
  /* ...remaining shadcn variables mapped from brand.css */
}
```

This bridge demonstrates integration with the existing design system rather
than ignoring it.

---

## 5. List view (left panel)

`shadcn/ui` `Table` component with four columns:

| Column | Content |
|---|---|
| **Business** | Business name. Bold/primary text. |
| **Industry** | Muted text. |
| **Score** | 300–850 credit score, colored by risk band. `—` for Pending. |
| **Attention** | Colored dot + label (Urgent / Review / clean = no badge). |

### Interaction

- **Default sort**: attention severity descending — Urgent → Review → Clean.
  This makes the "spot which businesses need attention" capability self-evident
  on first paint.
- **Row click**: sets selected business; selected row gets brand-primary tint
  background + left-border accent.
- **No search**, **no filter**, **no manual sort controls** — 5 businesses
  doesn't warrant the controls cost.

### Visual sketch

```
┌─────────────────────────────────────────────────────────────┐
│ Business              Industry        Score    Attention    │
├─────────────────────────────────────────────────────────────┤
│ Bright Construction   Construction    384  🔴  Urgent       │
│ Echo Tech Solutions   Technology      —    🟡  Review       │
│ Delta Logistics       Transport       558       —           │
│ Acme Traders          Retail          612       —           │
│ Cape Foods Distrib.   Food & Bev.     741       —           │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. Detail view (right panel)

Vertical scroll stack with four sections (top to bottom):

### 6.1 Header

- Business name (primary heading)
- Registration number + industry (muted line)
- Status pill (Complete / Pending)
- Attention badge

### 6.2 Score

```
612                  [Medium risk]
├──────────●───────────────────┤
300                          850
⚠ Limited credit history — score may be unreliable   ← only if thin file
```

- Big numeric score (or "Score not yet available" if null)
- Risk band pill (color: Low=green, Medium=amber, High=red, null=muted)
- Linear scale bar 300–850 with a dot at the score, dot colored by risk band
- **Conditional thin-file warning callout** below — yellow alert with
  `AlertTriangle` icon, only rendered if `creditReports.isThinFile === true`
  (affects assessment 102 in the seed data)

### 6.3 Score breakdown

Recharts `BarChart` with `layout="vertical"` rendering 4 horizontal bars, one
per category from `scoreItems`:

```
Payment History     ████████░░  68
Credit Utilisation  █████░░░░░  55
Business Age        ███████░░░  72
Cash Flow           ██████░░░░  62
```

Color thresholds (consistent with attention badge colors):

| Score | Color |
|---|---|
| `< 40` | Red |
| `40 – 65` | Amber |
| `> 65` | Green |

Numeric label rendered at end of each bar.

### 6.4 Financial snapshot

```
Credits        R485 000
Debits         R312 000
Net flow       R173 000  ↑  (36% margin)

[████████████░░░░░░░░]              ← stacked bar
 debits R312k        net R173k

3 months analysed                  ← muted "coverage" chip
```

- Three line items with **ZAR** formatting via `Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' })`
- **Derived metric: margin %** = `(credits − debits) / credits`. The single most
  useful synthesized number for an analyst.
- **Stacked bar**: total width = credits, filled portion = debits, remaining =
  net flow. Visualizes operating-margin tightness at a glance.
- **Negative net flow** (debits ≥ credits): net flow row turns red; this also
  triggers the Urgent attention badge.
- **Months analysed chip**: muted, footer-style. Data-confidence signal.

---

## 7. Attention rule

`computeAttentionState(creditReport, bankStatement, scoreItems, assessment)`
returns `{ state: 'urgent' | 'review' | 'clean', reason: string | null }`.

**Precedence (top-down — first match wins):**

| # | Condition | State | Reason string |
|---|---|---|---|
| 1 | `assessment.status === 'Pending'` | `review` | `"Assessment pending"` |
| 2 | `creditReport.isThinFile === true` | `urgent` | `"Limited credit history"` |
| 3 | `creditReport.riskBand === 'High'` | `urgent` | `"High risk profile"` |
| 4 | `bankStatement.totalDebits ≥ bankStatement.totalCredits` | `urgent` | `"Negative cash flow"` |
| 5 | Any `scoreItem.score < 50` | `review` | `"<Category> below threshold"` |
| 6 | _none of the above_ | `clean` | `null` |

Precedence rationale:
- Thin file beats high risk because the score itself is unreliable when the
  file is thin.
- High risk beats negative cash flow because risk band is a synthesized signal
  that already accounts for multiple factors.
- Low individual category sits at the bottom because it's the weakest signal —
  a single weak category in an otherwise strong assessment isn't urgent.

This function is **pure** and lives in `src/lib/attention.js` (or similar).
Component code calls it; it has no dependencies on React or fetch.

---

## 8. Pure helpers

### `computeMargin(credits, debits)`

Returns `{ amount: number, pct: number, isNegative: boolean }`.

Edge cases:
- `credits === 0` → `pct = 0`, `isNegative = true if debits > 0 else false`
- `credits === null || debits === null` → returns `null` (Pending case)
- `debits > credits` → `isNegative: true`, `amount` negative

### `formatZAR(amount)`

Wraps `Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 })`.

Edge cases:
- `null` / `undefined` → returns `'—'`

---

## 9. States

### Loading

shadcn `Skeleton` components shaped to match real content:
- List view: 5 row-shaped skeletons
- Detail view: section-shaped skeletons matching the 4 detail sections

### Error

Per-panel error block. Does not blow up the whole app on one failed endpoint:

```
⚠  Couldn't load credit report
   [Retry]                          ← wired to TanStack Query's refetch()
```

### No business selected (initial load)

Detail panel shows a centered empty state:
- `<FileText />` icon (muted)
- "Select a business to view its credit assessment"

**No auto-selection** on first load. The "click → panel populates" interaction
is the better demo moment than presumptively selecting a row.

### Pending assessment (business 5 / assessment 105)

- Header renders fully (name, industry, registration, "Pending" status pill,
  "Review" attention badge)
- Score section: "Score not yet available — assessment in progress"
- Breakdown section: "Category breakdown not yet available"
- Financial section: "Bank statement analysis not yet available"

All muted-section styling, no skeletons (this is the resolved state, not a
loading state).

### Thin file (assessment 102)

Detail header renders normally. Inside the Score section, the conditional
warning callout appears below the score number (see [§6.2](#62-score)). The
list-view attention badge for this row is **Urgent — Limited credit history**.

---

## 10. Testing

**Scope**: Vitest unit tests for pure logic only. **No component or
integration tests.**

### Test files

| File | Function under test |
|---|---|
| `src/lib/attention.test.js` | `computeAttentionState` — exhaustive precedence cases (one test per rule + at least one combination test verifying ordering) |
| `src/lib/finance.test.js` | `computeMargin` — positive, negative, zero credits, null inputs |
| `src/lib/format.test.js` | `formatZAR` — typical amount, zero, null |

Vitest is added via `vite` (no separate config needed; Vite handles it). Tests
run via `npm test` (script added in package.json).

### What we're NOT testing and why

- **Components**: testing `<div>` renders mostly verifies nothing useful for a
  2-hour build; the dev server gives faster feedback.
- **Integration with json-server**: would require mocking fetch or running the
  server in the test — not worth the setup.

---

## 11. Currency & locale

- Currency: **ZAR** (South African Rand). Inferred from the SA company
  registration number format in the seed data (`2018/123456/07`).
- Number format: South African locale (`en-ZA`), no decimal places for
  whole-rand display (`R485 000`).

---

## 12. Out-of-scope / what we are **NOT** building

These have been considered and explicitly rejected to protect the 2-hour
budget and stay aligned with the brief:

| Excluded | Why |
|---|---|
| React Router / deep-linking | Master-detail on one page; 5 businesses doesn't earn routing. |
| Mobile / responsive layout | Analyst desktop tool — desktop-first only. |
| Search / filter / manual sort controls | 5 businesses; controls cost more than they earn. |
| Auto-select first business on load | Hides the "click → panel populates" affordance; presumptive. |
| Time-series / monthly trend charts | No monthly data exists in the seed; faking it would be lying. |
| Cross-business benchmarks / industry comparisons | No comparison data in the seed. |
| Mutations / writes / forms | Read-only brief. |
| Component-level tests | Setup cost too high for 2hr build. |
| GitHub issues per slice | Commit history is the record; `to-issues` is for cross-day work. |
| Radial gauge for credit score | Linear scale bar is more informative; gauge is the obvious "shadcn dashboard" cliché. |
| Radar chart for score breakdown | Bars give precise comparison; radar is shape-only and cramps at narrow widths. |
| Assessment PDF in the repo | Confidential, excluded via `.gitignore`. |

---

## 13. Commit plan

All commits land on `feat/credit-dashboard`. PR opened against `main` at
submission. **No `Co-Authored-By` trailer in any commit.**

| # | Slice | Est. | What lights up |
|---|---|---|---|
| 1 | `chore: install deps and configure tooling` | 15 min | Tailwind, shadcn init, TanStack Query, Recharts, lucide, Vitest. brand.css bridged to shadcn CSS vars. |
| 2 | `feat(data): api module and TanStack Query hooks` | 10 min | `api.js` SDK functions, `useBusinesses`, `useBusinessDetail`. `QueryClientProvider` mounted. |
| 3 | `feat(logic): attention rule with tests` | 10 min | `computeAttentionState` + Vitest cases. |
| 4 | `feat(logic): financial helpers with tests` | 8 min | `computeMargin`, `formatZAR` + tests. |
| 5 | `feat(ui): app shell with master-detail layout` | 10 min | Two-column layout, empty list, empty detail placeholder. **Tracer-bullet checkpoint.** |
| 6 | `feat(ui): business list with attention sort` | 15 min | Table populated, attention badges, default sort, row click → selection. |
| 7 | `feat(ui): detail header and score section` | 15 min | Header + big number + scale bar + thin-file warning. |
| 8 | `feat(ui): score breakdown bars` | 10 min | Recharts horizontal bars with thresholds. |
| 9 | `feat(ui): financial snapshot` | 10 min | Numbers + margin + stacked bar + months chip. |
| 10 | `feat(ui): loading skeletons and pending state` | 10 min | Skeleton loaders; Pending business shows muted sections. |
| 11 | `docs: PR description with AI usage` | 5 min | Buffer / polish / PR description. |

**Total: ~118 min. Buffer: ~7 min.**

---

## 14. Submission

- PR opens **`feat/credit-dashboard` → `main`** at the end.
- PR description includes:
  - Link to a 5–10 min screen recording walking through what was built and key decisions.
  - Disclosure of AI tools used and what they were asked to do (Claude Code, the four project-local skills: `grill-me`, `to-prd`, `to-issues`, `tdd`).
- Repo: public on `kudzai930/fe-assessment`. Assessor invited as collaborator.

---

## Appendix: data shape reference

See `CLAUDE.md` for the canonical data model. Briefly:

```
businesses (1) ─── (many) assessments ──┬── (1) creditReports     [score, riskBand, isThinFile]
                                        ├── (1) bankStatements    [totalCredits, totalDebits, monthsAnalysed]
                                        └── (many) scoreItems     [category, score 0–100]
```

Score scales:
- `creditReports.score` → 300–850 (credit-bureau style)
- `scoreItems.score` → 0–100 (category breakdown)

Edge-case data in seed:
- **Business 5 / assessment 105** — Pending; nulls throughout creditReport, bankStatement; no scoreItems.
- **Business 2 / assessment 102** — Thin file flag set; High risk band; near-negative cash flow (R128k credits / R119k debits).
- **Business 3 / assessment 103** — 6 months analysed (vs 3 for others); strongest profile.
