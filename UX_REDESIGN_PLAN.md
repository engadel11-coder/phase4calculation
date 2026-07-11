# Adel Shoring Calc PWA — Phase 3 · Task 1
# UX/UI Analysis & Redesign Plan (analysis only — no code changed)

**Author:** Manar Al-Eskan Senior Formwork Design Engineer
**Date:** 2026-07-05 · **Baseline:** v2.0 Stable (engine.js md5 d1598bec…, cache v22)
**Constraint:** This plan touches **no calculations, formulas, or the 11-step sequence**. The
calculation engine (engine.js) and diagrams (diagrams.js) remain byte-locked. All proposals below
are **presentation/navigation only**.

---

## 1. Current UI — as-built inventory

**Navigation:** a single horizontal tab bar (`#tabs`) with **8 tabs**, plus a top toolbar with
global actions (Save, Projects, Reset All Overrides, Print, Export ▾ → Excel/Word/PDF).

| # | Tab | Content | Inputs shown |
|---|-----|---------|--------------|
| 1 | Company Profile | 11 company fields + logo | companyName, department, address, phone, email, website, cr, defEngineer, defChecker, defApprover, companyNotes |
| 2 | Project Info | 9 project fields | projectName, projectNo, location, client, consultant, drawingNo, revision, date, docNo |
| 3 | Design Inputs | **11 primary (P) inputs** | t, beam_d, beam_w, H, lift, Vw, soil, tubef, target, gx, by |
| 4 | Materials & Parameters | **45 constant (C) inputs** in one flat grid | concrete/formwork/LL, plywood(6), whitewood(7), aluminium(4), cuplock(6), wind(7), jack(9), misc |
| 5 | Proposal & Overrides | 3 tables: Adopted (5), Auto Grid Proposal (~18 nodes), All other computed values (dozens) | every computed node is override-capable |
| 6 | Results | full 27-check Pass/Fail table (Sheet, Desc, Formula, Calc, Allow, Ratio, Status, Remarks) | — |
| 7 | Load Diagrams | 4 SVG diagrams (plywood, whitewood, aluminium, cuplock) | — |
| 8 | Calculation Note | full printable report (cover + 11 sections + conclusion) | — |

**Totals:** 8 tabs · 56 numeric inputs (11 primary + 45 constants) · 20 metadata fields · 3 override tables.

---

## 2. Findings by review axis

### 2.1 Every screen
- **Company & Project (tabs 1–2):** set-once/rarely-changed metadata sitting *before* the actual
  engineering work. On mobile they push the frequently-used Design Inputs to tab 3.
- **Design Inputs (tab 3):** the true daily workspace — only 11 fields, well-scoped. Good.
- **Materials & Parameters (tab 4):** **the main UX weakness.** 45 constants in one undifferentiated
  grid. 99% of sessions never touch these (they encode the Standard Calculation Note's fixed
  properties). Yet they occupy a top-level tab of equal visual weight to Design Inputs, and mixing
  them invites accidental edits to locked values (Fb, Fv, SWL, aluminium allowables, wind coefficients).
- **Proposal & Overrides (tab 5):** powerful but dense — the "All other computed values" table is
  expert-only and long; overwhelming for routine use.
- **Results / Diagrams / Note (tabs 6–8):** appropriate as full-screen outputs.

### 2.2 Every input — frequency classification
Based on the design workflow (a new slab/beam job = change geometry, height, wind, soil, grid):

**A — Frequently used (every job) → must stay front & centre (Design Inputs):**
`t` (slab thickness), `beam_d`, `beam_w`, `H` (support height), `gx` (joist span/alu spacing),
`by` (beam ledger/alu span), `Vw` (wind speed), `soil` (bearing).

**B — Occasionally used (per project conditions) → keep primary but grouped:**
`lift` (lift height), `tubef` (sound/used tube), `target` (proposal utilisation).

**C — Rarely used (only when specs change) → Advanced/collapsed constants:**
All 45 group-C values. Sub-clusters:
- *Loads & factors:* gc, fw, LL, imp
- *Plywood:* Zp, Ip, IbQ, Fbp, Fsp, Ep
- *Whitewood:* wb_, wd_, Fbw0, K8, Fvw0, kShear, Ew
- *Aluminium:* Ma, Va, Ia, Ea
- *Cuplock / steel:* SWL0, Ast, rst, Fy, Esteel, selfwt, Stube, coupler
- *Deflection & wind:* defl_n, Kz, Kzt, Kd, Gf, Cf, phi
- *Base jack / U-head:* bp, rc, jdia, jExt, jExtMax, jK, jSWL, jFoS, timPerp, bp

**D — Expert-only outputs → collapse by default (Proposal & Overrides):**
the "All other computed values" table and most Auto-Grid intermediate nodes.

### 2.3 Navigation
- 8 equal-weight tabs is heavy on a phone (primary device). Horizontal scroll/crowding.
- Logical flow is **Metadata → Inputs → Review/Adjust → Output**, but current tab order buries the
  daily inputs behind two metadata tabs.
- No visual grouping of "setup vs work vs output".

### 2.4 User workflow (observed)
Typical job: open → (metadata already saved) → **Design Inputs** → glance **Results** → tweak grid in
**Proposal** if a check is high → **Export/Print**. So the hot path is tabs **3 → 6 → (5) → 8**, while
tabs **1, 2, 4** are cold. The layout doesn't reflect this hot/cold split.

### 2.5 Report workflow
- Export ▾ (Excel/Word/PDF) + Print are global and always available — good.
- But report identity fields (Doc No, Rev, Date, approvers) live in tabs 1–2, far from the Note/Export
  action. A user exporting often jumps back to Project Info to set Rev/Doc.

---

## 3. Decisions requested (frequently-used / advanced / collapsed / visible)

### Which inputs are FREQUENTLY USED (keep visible, primary)
`t`, `beam_d`, `beam_w`, `H`, `gx`, `by`, `Vw`, `soil` — the 8 job-defining inputs.
Secondary-but-primary (kept, grouped just below): `lift`, `tubef`, `target`.

### Which inputs should become ADVANCED (hidden behind an "Advanced" disclosure)
**All 45 group-C constants**, organised into 6 labelled collapsible sub-groups:
Loads & Factors · Plywood · Whitewood · Aluminium · Cuplock/Steel · Wind · Base Jack/U-Head.
Rationale: they mirror the fixed Standard-Calculation-Note properties (Fb 7, Fv 0.60, aluminium
7.7/40, Cuplock SWL 42.94, L/360) and changing them is an exceptional, spec-level action.

### Which sections should be COLLAPSED by default
- Materials & Parameters → collapsed "Advanced parameters" accordion (each sub-group a collapsed panel).
- Proposal & Overrides → keep **Adopted Configuration** cards open; collapse **Auto-Grid Proposal**
  and **All other computed values** into "Show advanced overrides".
- Company Profile secondary fields (address/phone/email/website/cr/notes) → collapsed "Contact & extras".

### Which sections should STAY VISIBLE
- Design Inputs (the 8–11 primary fields).
- Results Pass/Fail summary + governing badge.
- Adopted Configuration summary cards.
- Load Diagrams and Calculation Note (full-screen outputs).
- Global toolbar (Save/Projects/Print/Export).

---

## 4. Proposed redesign (navigation & disclosure — no calc change)

### 4.1 Re-group the 8 tabs into 3 phases (visual grouping, same tabs underneath)
```
SETUP        →   Company · Project
DESIGN       →   Inputs · Proposal · Results · Diagrams
REPORT       →   Calculation Note   (+ Export/Print in toolbar)
```
Reorder so **Design Inputs is the landing tab** for returning users (metadata persists via Save).

### 4.2 Design Inputs tab — two zones
- **Zone 1 "Job Inputs" (always visible):** the 8 frequent inputs + the 3 secondary (lift, tubef,
  target) in a labelled sub-row.
- No constants here.

### 4.3 New disclosure pattern for constants
- Replace the flat 45-field Materials grid with an **"Advanced Parameters" accordion**: 6–7 collapsed
  panels (Loads, Plywood, Whitewood, Aluminium, Cuplock/Steel, Wind, Base Jack). Each panel header
  shows a lock/spec hint ("matches Standard Calculation Note — edit only if specification changes").
- A single **"Restore default properties"** affordance per panel (UI only — resets those inputs to
  their INPUT_DEFS defaults; no formula change).

### 4.4 Proposal & Overrides — progressive disclosure
- Keep the 6 **Adopted Configuration** summary cards visible.
- Collapse "Auto-Grid Proposal" and "All other computed values" behind **"Advanced overrides"**.
- Badge the count of active overrides (already exists) at the top.

### 4.5 Report identity shortcut
- Add a compact **Doc No / Rev / Date** strip on the Calculation Note / Export area (reads/writes the
  same project fields) so users needn't leave to Project Info before exporting. (UI binding only.)

### 4.6 Mobile-first polish
- Sticky compact tab bar grouped by the 3 phases; larger tap targets.
- Keep the existing responsive CSS-Grid input layout (already fluid).

---

## 5. Explicit non-goals (locked)
- **No change** to engine.js, diagrams.js, INPUT_DEFS values, or the 11-step sequence.
- **No change** to any equation, allowable, material default, or Pass/Fail logic.
- Golden result stays **overall 0.9128 · 27 checks · ALL SAFE · FoS 4.71**.
- References unchanged: SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22; L/360.

---

## 6. Proposed implementation phases (for approval — each independently reversible)
1. **P3-T2:** Reorder/group tabs into Setup/Design/Report; land on Design Inputs. (nav only)
2. **P3-T3:** Convert Materials tab to the 6-panel Advanced accordion (collapsed by default).
3. **P3-T4:** Progressive disclosure in Proposal & Overrides.
4. **P3-T5:** Doc/Rev/Date strip near Export; Company contact-fields collapse.
5. **P3-T6:** Mobile tab-bar + tap-target polish; regression + QA pass.

Each step: presentation only, engine md5 re-verified, golden values re-checked, exports re-tested,
cache bumped, PROJECT_STATUS updated.

---

## 7. Summary recommendation
The engine and report system are production-stable; the remaining UX friction is **information density
and hot/cold ordering**, not correctness. The single highest-impact change is **demoting the 45
constant material/code parameters into a collapsed "Advanced" accordion** and **surfacing the 8–11
job inputs as the landing screen**, with the 8 tabs regrouped into Setup → Design → Report. This makes
routine falsework design faster and safer (locked properties protected from accidental edits) while
preserving every calculation exactly.

**Awaiting your approval before any code is written.**
