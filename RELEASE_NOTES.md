# Adel Shoring Calc PWA — RELEASE NOTES
**Product:** Adel Shoring Calc — Cuplock Falsework & Shoring Design PWA
**Owner / Engineer:** Manar Al-Eskan Senior Formwork Design Engineer
**Primary methodology:** Manar Al-Eskan Standard Calculation Note
**Current stable release:** v2.1 Stable · **Development head:** Phase 4 COMPLETE + Applied Loads display fix (cache v39)
**Date:** 2026-07-05

## Fix — Calculation Note "Applied Loads" display (2026-07-05)

The Applied Loads cards in the calculation note showed FORMWORK and LIVE LOAD swapped (they were
hard-coded literals). They now read from the engine inputs: **FORMWORK = 0.50 kN/m²** (formwork
self-weight allowance) and **LIVE LOAD = 2.40 kN/m²** (construction / working load, ACI 347 minimum).
Display binding only — the engine, equations, load combinations, Excel mapping and exports are unchanged.
The service load equation remains **ws = 25·t + 0.50 + 2.40**, and all numerical results are identical
(0.9128 · 27 checks · ALL SAFE · FoS 4.71). Cache v39.

## v2.2 — Phase 4: Engineering Project Management Platform (2026-07-05)

The application is now a project-management platform on top of the (unchanged) calculation engine.
Engine, formulas, Excel mapping and export engine are byte-locked throughout Phase 4
(engine.js d1598bec…, diagrams.js 060e34ff…; golden result 0.9128 · 27 checks · ALL SAFE · FoS 4.71).

- **4.1 Home Dashboard** — topbar (Save / Export / Print / Projects), four KPI cards
  (Current Project · Engineering Status · Last Saved · Report Status) and twelve numbered workflow cards.
- **4.2 Project Library** — searchable/filterable project cards (name, client, location, system type,
  status, last modified) with Open / Edit / Duplicate / Favourite / Delete, overview cards, and a
  professional New Project form. Library metadata lives in a separate store (asc:projmeta).
- **4.3 Project Templates** — five engineering templates (Cuplock Slab Shoring, Ringlock Shoring,
  Wall / Column / Beam Formwork) that scaffold a new project from standard defaults.
- **4.4 Recent Projects** — last opened / last modified with Quick Open.
- **4.5 Favourite Projects** — pin/unpin with a dedicated Favourites page.
- **4.6 Search & Filtering** — search by name / client / location; filter by system type, status and
  date; Clear and Reset controls.
- **4.7 Auto Save** — automatic save on change, Saving/Saved indicator and Last Saved timestamp.
- **4.8 Version History** — numbered snapshots with date/time and action summary; View (read-only) and
  Restore.
- **4.10 Backup & Restore** — "Backup" exports every project + library metadata to a single versioned,
  timestamped JSON file; "Restore" imports it with schema/version validation, never overwriting existing
  projects unless explicitly confirmed, assigning new IDs on duplicate-ID conflicts while preserving all
  engineering inputs and results. Success/error notifications throughout. Restored and duplicated
  projects verified to produce identical calculations and identical Excel/PDF exports.
- **4.9 Duplicate Project** — duplicateProject(projectId) deep-clones a project with a unique "(Copy)"
  identifier, preserving project information, geometry, materials, loads, advanced settings, overrides
  and results; the original is never modified. Wired to the Duplicate action on each project card with a
  "Project duplicated successfully" confirmation. Validated: original unchanged, unique ID, inputs
  preserved, calculations unchanged, Excel + PDF exports still working, no console errors, no broken
  functions.

All UI work uses the Global Design System tokens, is responsive (desktop/mobile) and supports Arabic RTL.
Service-worker cache: v38. **Phase 4 complete.**

> **Engineering basis (constant across all releases):**
> 11-step sequence — 1 Design Inputs · 2 Load Calculations · 3 Plywood Check · 4 Whitewood Check ·
> 5 Aluminum Beam Check · 6 Cuplock Standard Check · 7 Bracing Check · 8 Wind Load Check ·
> 9 Combined Axial + Wind Check · 10 Stability Review · 11 Final Design Summary.
> References: SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22.
> Materials: Whitewood Fb 7 / Fv 0.60 N/mm²; Aluminium Mallow 7.7 kN·m / Vallow 40 kN;
> Cuplock OD 48.3 / t 3.2 / A 453 mm² / r 16 mm / SWL 42.94 kN. Deflection L/360 unless specified.
> Every note shows equations, Pass/Fail tables, governing checks, and an engineering conclusion.
> Calculation engine locked: engine.js md5 `d1598bec31a5dade5aaed9210609033d` ·
> diagrams.js `060e34ff458bf24351fd688074504a21`.
> **Verified golden result (defaults):** overall utilisation **0.9128** · **27 checks** · **ALL SAFE** ·
> Overturning **FoS = 4.71 ≥ 1.5** · governing = Secondary Whitewood 75×75 bending 0.91.

---

## Features completed (Phase 1 → Phase 3)

**Phase 1 — Core Calculation Engine**
- Full Cuplock falsework calculation core for slab + beam vertical support, implementing the complete
  11-step sequence with continuous-span basis (M = wL²/10, V = 0.6·wL, δ = wL⁴/145EI) and L/360.
- Locked material set (Whitewood, Aluminium, Cuplock) and the five design references.
- Automatic grid proposal with manual override capability for every computed node.
- PWA shell (engine.js, diagrams.js, app.js, index.html, service worker), interactive results table,
  and four load diagrams (plywood, whitewood, aluminium, Cuplock).

**Phase 2 — Professional Report System (Tasks 1–10)** — turned raw results into an exportable,
professional calculation note without touching the engine.

**Phase 2.5 — Stabilization & QA** — full audit, dead-code removal, and verification that results are
identical to pre-Phase-2; tagged **v2.0 Stable** as the rollback baseline.

**Phase 3 — UX Engineering** — Task 1 UX analysis & approved redesign plan; Task 2 converted the
multi-tab interface to a modern single-page collapsible-card workflow; a centralized **Global Design
System** (72 CSS design tokens: colours, status PASS/FAIL/WARNING, radius, shadow, typography, spacing,
breakpoints) with zero visual regression; a **Professional Engineering Dashboard** (three visual levels —
① Quick Design Inputs always visible, ② Project Information collapsed, ③ Engineering Parameters collapsed —
gradient header, sticky action bar, larger inputs, smoother accordion animation, mobile-first); and a
**Professional Calculation Note** — a 12-section international-consultant report.

---

## UI improvements
- **Single-page collapsible-card workflow** replacing the former 8-tab navigation (Phase 3 Task 2),
  ordered: Quick Design Inputs (top) · Project Information · Geometry · Shoring Layout · Materials ·
  Advanced Settings · Engineering Results · Export.
- **Quick Design Inputs** surfaces the job-defining values first (slab thickness, beam depth/width,
  support height, wind speed, soil bearing); the 45 material/code constants are demoted into a
  collapsed **Materials** accordion, protecting locked properties from accidental edits.
- Accordion cards with persistent open/closed state (never reset while typing), navy-accented headers,
  and intent hints (e.g. "matches Standard Calculation Note — edit only if specifications change").
- Focus/caret preserved on every recompute (decimal entry never interrupted).
- Reused all existing builders (no duplicate code); each primary input rendered once (no duplicate ids).
- Documented design authority in **UI_GUIDELINES.md** (typography, spacing, cards, tables, inputs,
  buttons, icons, status colors, responsive/desktop/tablet/mobile, accordion, quick-design, dashboard,
  and report-consistency rules), grounded in the actual production tokens.

## Report improvements — Professional Calculation Note (12 sections)
- Rebuilt into a 12-section report, all values pulled straight from the engine (no recompute):
  1 Cover (two-line title "CUPLOCK FALSEWORK / STRUCTURAL CALCULATION NOTE", logos, project/company
  info, approvals) · 2 Table of Contents (auto-numbered) · 3 Project Information · 4 Design Codes
  (SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22 + AISC 360 ASD) · 5 Design Criteria
  (assumptions, safety factors, L/360, material grades) · 6 Geometry (dimension tables) · 7 Applied
  Loads (Concrete / Formwork / Live / service ws / factored wu / Wind cards) · 8 Engineering
  Calculations (grouped 8.1–8.7 + diagrams, equations, references) · 9 Engineering Checks
  (Member · Demand · Capacity · Utilisation % · FoS · Status + PASS/FAIL badge) · 10 Governing Member
  (highlighted card) · 11 Engineering Conclusion (Overall Status · Max Utilisation · FoS · Total /
  Passed · Engineering Notes — SAFE FOR CONSTRUCTION) · 12 Appendix (Material Properties · Section
  Properties · Design Parameters · Input Summary).
- A4 layout, corporate colours, consistent headings, professional spacing, automatic page breaks,
  responsive inside the PWA. Word and Excel exporters were left byte-identical (values unchanged).

## Report improvements (earlier)
- **Professional calculation note**: cover page (7 sections) → 11 numbered sections following the exact
  sequence → engineering-conclusion summary panel → approvals/signatures.
- **Dynamic header/footer** from Company Profile (logo, company, department, Document No, Revision, Date;
  footer "Company · Generated by Adel Shoring Calc · Rev · Page X of Y").
- **Result visualization**: four states — PASS (green ✓), FAIL (red ✕), WARNING (amber ⚠, near-limit
  advisory on the governing row), SUCCESS (conclusion band) — all black-&-white/print-safe via border
  patterns, meaning never conveyed by color alone.
- **Cover redesign** with Project Information, Company Information, Design Scope, Applicable Standards,
  and Approvals; **Engineering Conclusion** rebuilt as a professional panel (status band + metric cards
  + detail table listing the governing check, standards, conditions incl. L/360, and summary notes).
- Refined engineering tables (fixed colgroup widths, navy header, zebra rows, `#c9d6e3` borders,
  right-aligned numerics, centered status).

## Export improvements
- **PDF** — A4 print layout with symmetric margins (16mm top/bottom · 15mm sides), no broken tables, no
  orphan titles, consistent Arial, crisp SVG diagrams.
- **Word** — aligned to the PDF layout: banded numbered section headers, zebra check tables with
  right-aligned numerics and centered status, 7-section cover, conclusion panel, real PAGE/NUMPAGES
  header & footer fields (15 tables, sections 1–11, 4 embedded diagrams).
- **Excel** — professional workbook with 6 sheets (**Project Information · Design Inputs · Slab · Beam ·
  Stability · Summary**), frozen headers, autofilter on check tables, auto column widths, merged title
  banners, and a standard style sheet (opens with zero warnings/errors).
- All three exports reproduce the **same locked calculations** (0.9128 · 27 checks · ALL SAFE · FoS 4.71).

## Engineering improvements
- The 11-step sequence is enforced end-to-end, each step showing its **equation**, a **Pass/Fail table**,
  and contributing to the identified **governing check** and the final **engineering conclusion**.
- Material properties and section constants exactly match the directive: Whitewood Fb 7 → 7.7 N/mm²
  (×K8) / Fv 0.60 → 0.66 N/mm² (×K8); Aluminium Mallow 7.7 kN·m / Vallow 40 kN; Cuplock OD 48.3 /
  t 3.2 / A 453 / r 16 / SWL 42.94 kN (used-tube factor 0.8 → effective 28.56 kN).
- Deflection limited to L/360; combined axial + wind checked to AISC 360 (ASD) H1-1 for steel tubes;
  overturning stability reported with FoS ≥ 1.5.
- Engine integrity guaranteed: byte-locked md5, verified identical across Phases 2, 2.5, and 3 (all UI/
  report/export work is presentation only — no formula, allowable, or sequence changed).
- App↔Excel parity maintained so the workbook mirrors the app engine.

---

## Version history (summary)
| Milestone | Scope |
|-----------|-------|
| Phase 1 | Core calculation engine + PWA shell + diagrams |
| Phase 2 (T1–T10) | Professional report system: UI, header/footer, tables, visualization, cover, conclusion, PDF, Word, Excel |
| Phase 2.5 | Stabilization & QA audit; dead-code removal; results proven unchanged |
| **v2.0 Stable** | First stable release; rollback baseline (CHECKSUMS verified) |
| Phase 3 · T1 | UX analysis & approved redesign plan |
| Phase 3 · T2 | Tabs → single-page collapsible-card workflow |
| Phase 3 · Design System | 72 centralized CSS tokens; zero visual regression (cache v24) |
| Phase 3 · Dashboard | Three-level professional Home screen + sticky action bar (cache v25) |
| Phase 3 · Calc Note | 12-section professional calculation note; Word/Excel byte-identical (cache v26) |

---

## Remaining roadmap
- **Phase 3 — UX Engineering** *(complete — Design System, Dashboard, Professional Note delivered; optional future polish:* Materials-accordion sub-grouping (Loads · Plywood ·
  Whitewood · Aluminium · Cuplock/Steel · Wind · Base Jack), progressive disclosure in Proposal &
  Overrides, Doc/Rev/Date shortcut near Export, mobile tab-bar/tap-target polish + regression & QA.
- **Phase 4 — Project Library:** save/open/duplicate/compare complete design cases, offline, with
  import/export.
- **Phase 5 — Smart Recommendation Engine:** advisory suggestions from existing checks with transparent
  rationale and one-tap apply.
- **Phase 6 — Design Optimization:** ranked economical configurations that still pass every check (engine
  used only as evaluator).
- **Phase 7 — Engineering Visualization:** richer diagrams, falsework elevation/plan, utilisation
  heat-mapping, embeddable into the note.
- **Phase 8 — Quantity Take-Off (BOQ):** bill of materials from the adopted grid; BOQ in Excel/PDF.
- **Phase 9 — Commercial Proposal:** priced BOQ → branded proposal with the calculation note as annex.
- **Phase 10 — Android / Desktop Release:** package the PWA as signed Android + desktop apps, offline-first.

*(Full detail with Purpose / Objectives / Deliverables / Dependencies per phase in PROJECT_ROADMAP.md.)*

---

## Engineering conclusion
From Phase 1 through the current Phase 3 progress, Adel Shoring Calc has grown from a correct Cuplock
falsework calculation engine into a professional, offline design tool with a modern single-page workflow
and consistent PDF / Word / Excel deliverables — while the **calculation engine has remained byte-for-byte
unchanged** and every result stays traceable to the Standard Calculation Note and the five references. The
verified design state (overall utilisation **0.9128**, **27 checks**, **ALL SAFE**, Overturning **FoS =
4.71 ≥ 1.5**, governing = Secondary Whitewood bending 0.91) confirms the system is **SAFE FOR CONSTRUCTION**
at the default configuration. The product is stable at **v2.0**, with Phase 3 UX work underway and Phases
4–10 defined for delivery.
