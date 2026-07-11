# Adel Shoring Calc PWA — PROJECT ROADMAP
**Owner / Engineer:** Manar Al-Eskan Senior Formwork Design Engineer
**Master reference:** Manar Al-Eskan Standard Calculation Note (primary design methodology)
**Document type:** Master roadmap (living document) · **Created:** 2026-07-05

> **Engineering invariants (apply to every phase, never relaxed):**
> Mandatory 11-step sequence — 1 Design Inputs · 2 Load Calculations · 3 Plywood Check ·
> 4 Whitewood Check · 5 Aluminum Beam Check · 6 Cuplock Standard Check · 7 Bracing Check ·
> 8 Wind Load Check · 9 Combined Axial + Wind Check · 10 Stability Review · 11 Final Design Summary.
> References: SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22.
> Materials: Whitewood Fb 7 / Fv 0.60 N/mm²; Aluminium Mallow 7.7 kN·m / Vallow 40 kN;
> Cuplock OD 48.3 / t 3.2 / A 453 / r 16 / SWL 42.94 kN. Deflection L/360 unless otherwise specified.
> Every note shows equations, Pass/Fail tables, governing checks, and an engineering conclusion.
> The calculation engine (engine.js md5 d1598bec…, diagrams.js 060e34ff…) is byte-locked; any phase
> that would alter it requires explicit calc-change authorization plus app↔Excel parity re-verification.

---

# Vision

Adel Shoring Calc PWA aims to become the **complete, self-contained digital engineering workspace for
Cuplock falsework and shoring design** at Manar Al-Eskan — taking a temporary-works engineer from raw
site inputs to a signed, standards-compliant calculation note, a full bill of materials, and a
commercial proposal, entirely offline on a phone, tablet, or desktop.

The long-term intent is a tool that is:
- **Authoritative** — every result traceable to the Standard Calculation Note and to SBC 301 / ACI 347 /
  BS EN 12811 / BS 5975 / ASCE 7-22, with the 11-step sequence enforced and the governing check always
  identified.
- **Fast** — routine slab/beam falsework designed in minutes through a guided single-page workflow, with
  locked material properties protected from accidental edits.
- **Smart** — the tool proposes safe, economical grids and flags near-limit checks, then lets the
  engineer optimise for cost or capacity.
- **Complete** — from design → visualization → quantity take-off → commercial proposal, one continuous
  workflow instead of disconnected spreadsheets.
- **Portable & installable** — a PWA today, packaged Android/desktop apps tomorrow, always offline-first.

The guiding principle: **the engineer stays in control and accountable; the tool accelerates and
documents, but never hides the equations or the safety margins.**

---

# Current Version

**Adel Shoring Calc PWA v2.0 Stable** — first stable release (rollback baseline).
- Calculation engine locked: engine.js md5 `d1598bec31a5dade5aaed9210609033d` · diagrams.js `060e34ff458bf24351fd688074504a21`.
- Golden verified result (defaults): overall utilisation **0.9128** · **27 checks** · **ALL SAFE** ·
  Overturning **FoS = 4.71 ≥ 1.5** · governing = Secondary Whitewood 75×75 bending 0.91.
- Development head is on Phase 3 (cache v23), building on v2.0 Stable; v2.0 remains the tagged rollback
  point (see RELEASE_v2.0_STABLE.md + CHECKSUMS.txt).

---

# Completed Phases

## Phase 1 — Core Calculation Engine ✅
Cuplock falsework calculation core implementing the 11-step sequence for slab + beam vertical support:
plywood, whitewood, aluminium primary, Cuplock standard, bracing, wind, combined axial+wind, and
stability, with continuous-span basis (M = wL²/10, V = 0.6wL, δ = wL⁴/145EI), L/360, and the locked
material set. Auto-grid proposal + manual overrides. Delivered the PWA shell (engine.js, diagrams.js,
app.js, index.html, sw.js) with the interactive results table and load diagrams.

## Phase 2 — Professional Report System ✅ (Tasks 1–10)
Turned raw results into a professional, exportable calculation note without touching the engine:
- T1 analysis · T2 report UI redesign · T3 dynamic header/footer from Company Profile ·
  T4 report tables (fixed widths, borders, alignment) · T5 result visualization (PASS/FAIL/WARNING/
  SUCCESS, black-&-white-safe) · T6 cover page (7 sections) · T7 engineering-conclusion summary panel ·
  T8 PDF export layout (A4 margins, no broken tables/orphan titles) · T9 Word export aligned to PDF ·
  T10 professional Excel workbook (Project Information · Design Inputs · Slab · Beam · Stability ·
  Summary; frozen headers, autofilter, auto column widths).
- Result: three professional exports (PDF, Word, Excel) all reproducing the same locked calculations.

## Phase 2.5 — Stabilization & Quality Assurance ✅
Full project audit: removed dead code (orphaned old header function + its CSS), confirmed no duplicate
functions/CSS/HTML, no broken imports, no console/runtime/syntax errors, verified all exports and the
offline PWA, and proved the engine byte-identical (calculations identical to pre-Phase-2). Produced
QA_REPORT.md. Tagged **v2.0 Stable** as the rollback baseline.

---

# Planned Phases

## Phase 3 — UX Engineering  *(in progress)*
**Purpose:** Make routine falsework design faster and safer by modernising the interface without
touching any calculation, while protecting the locked material/code properties from accidental edits.

**Objectives:**
- Replace multi-tab navigation with a single-page, collapsible-card engineering workflow (done: Task 2).
- Surface the ~8–11 job inputs first; demote the 45 material/code constants into a collapsed "Advanced"
  accordion sub-grouped (Loads · Plywood · Whitewood · Aluminium · Cuplock/Steel · Wind · Base Jack).
- Progressive disclosure for the proposal/overrides; report-identity (Doc/Rev/Date) shortcut near Export.
- Mobile-first polish (sticky grouped navigation, larger tap targets), full regression + QA pass.

**Expected Deliverables:**
- Redesigned single-page UI (collapsible cards), Advanced-parameters accordion, mobile-optimised layout.
- Updated PROJECT_STATUS + regression evidence (golden result unchanged), cache bump.

**Dependencies:** v2.0 Stable baseline; UX_REDESIGN_PLAN.md (approved). No engine change.

## Phase 4 — Project Library
**Purpose:** Let the engineer save, reopen, duplicate, and compare complete design cases (inputs +
company/project metadata + results) so recurring jobs are reused rather than re-entered.

**Objectives:**
- Named, versioned saved projects with offline persistence (IndexedDB/local storage).
- List/search/duplicate/delete; open a project to restore full state; export/import project files.
- Optional side-by-side comparison of two saved cases (inputs and governing utilisation).

**Expected Deliverables:**
- Project Library UI (save/open/manage), import/export of a portable project file, migration-safe schema.

**Dependencies:** Phase 3 UX (single-page workflow + state model); no engine change (stores inputs, not
new calculations).

## Phase 5 — Smart Recommendation Engine
**Purpose:** Guide the engineer toward safe, buildable, economical configurations by interpreting the
existing results — advisory only, never overriding engineering judgement or the locked calculations.

**Objectives:**
- Rule-based suggestions from the current check set (e.g. "governing check 0.91 near limit → reduce joist
  spacing one ledger step" or "increase standards / add bracing lift").
- Explain each recommendation with the equation and margin it addresses; one-tap apply-and-recompute.
- Highlight near-limit (WARNING) checks and infeasible inputs proactively.

**Expected Deliverables:**
- Recommendation panel tied to the results, transparent rationale per suggestion, apply/undo actions.

**Dependencies:** Phase 3 (surfaced results/warnings) and Phase 4 (to A/B saved variants). Reads engine
outputs only — no new calculation logic in the engine.

## Phase 6 — Design Optimization
**Purpose:** Search the allowable configuration space to propose the most economical grid/section that
still passes every check to the same standards and the same 11-step sequence.

**Objectives:**
- Constrained search over ledger spacings, member sizes, lift/bracing options against all checks.
- Objective functions: minimum material / minimum standards count / target utilisation band.
- Present ranked passing options with governing check and utilisation; engineer selects, never auto-commits.

**Expected Deliverables:**
- Optimizer that returns ranked compliant configurations + a chosen-vs-current comparison, all verified
  by re-running the existing (locked) checks.

**Dependencies:** Phase 5 (recommendation framework), Phase 4 (variants). Must reuse the locked engine as
the evaluator — optimisation ranks engine results, it does not change any formula.

## Phase 7 — Engineering Visualization
**Purpose:** Improve comprehension and review confidence with richer, accurate visuals of the falsework
system and its structural behaviour, driven entirely by existing computed values.

**Objectives:**
- Enhanced load diagrams, a schematic falsework elevation/plan (grid, standards, ledgers, bracing lifts),
  and utilisation heat-mapping of members.
- Interactive (tap a member → its check, equation, ratio); print-embeddable into the note.

**Expected Deliverables:**
- Upgraded diagram/visualization module + embeddable figures in the PDF/Word note.

**Dependencies:** Phases 1–3 (engine outputs + geometry, single-page UI). Visualization consumes results
only; no calculation change.

## Phase 8 — Quantity Take-Off (BOQ)
**Purpose:** Convert the adopted configuration into an accurate bill of materials for procurement and
site planning.

**Objectives:**
- Enumerate standards, ledgers, jacks/U-heads, aluminium beams, whitewood, plywood, couplers/bracing per
  the adopted grid, support height, and lift count.
- Quantities with lengths/counts and simple wastage factors; export BOQ to Excel/PDF alongside the note.

**Expected Deliverables:**
- Take-off engine (counts derived from adopted geometry) + BOQ sheet in the Excel export and a BOQ table
  in the note.

**Dependencies:** Phases 3–4 (adopted configuration + saved projects); Manar Al-Eskan Cuplock catalog
data (SWL vs lift-height). Derives quantities from geometry — does not alter design checks.

## Phase 9 — Commercial Proposal
**Purpose:** Produce a client-ready commercial proposal directly from the design + take-off, closing the
loop from engineering to offer.

**Objectives:**
- Apply rates/pricing to the BOQ; add scope, assumptions, exclusions, validity, and terms.
- Branded proposal document (Company Profile) with the calculation note as a technical annex.
- Configurable rate tables and currency; export to PDF/Word.

**Expected Deliverables:**
- Proposal generator (priced BOQ → branded proposal PDF/Word) with editable commercial terms.

**Dependencies:** Phase 8 (BOQ) and Company Profile branding. Commercial layer only — no engineering-calc
impact.

## Phase 10 — Android / Desktop Release
**Purpose:** Package the stable PWA as installable Android and desktop applications for field use, with
robust offline behaviour and simple distribution.

**Objectives:**
- Wrap the PWA (e.g. TWA/Capacitor for Android; Electron/Tauri or PWA-install for desktop).
- App icons/splash, offline caching validation, versioned release artifacts and signing.
- Store/enterprise distribution and an update path that preserves saved projects.

**Expected Deliverables:**
- Signed Android package + desktop build, release notes, and an install/update guide.

**Dependencies:** A feature-complete, QA-passed PWA (Phases 3–9 as desired), stable service worker and
manifest. Packaging only — the calculation engine remains identical to the web release.

---

## Roadmap governance
- Each phase ships in small, independently reversible tasks; after every task: re-verify engine md5,
  re-check the golden result (0.9128 / 27 checks / ALL SAFE / FoS 4.71), re-test PDF/Word/Excel, bump the
  SW cache, and update PROJECT_STATUS.md.
- Any change that would touch engine.js / diagrams.js / INPUT_DEFS values / the 11-step sequence / an
  equation / an allowable requires explicit authorization and app↔Excel parity re-verification, then the
  md5 baseline in this roadmap and PROJECT_STATUS is updated.
- v2.0 Stable remains the rollback baseline until a new stable release is explicitly tagged.
