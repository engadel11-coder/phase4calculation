# Adel Shoring Calc — Phase 2.5 Quality Assurance Report
**Prepared by:** Manar Al-Eskan Senior Formwork Design Engineer
**Date:** 2026-07-05  ·  **Scope:** Full project audit — stability & QA only (no new features, no UI redesign, no calculation changes)
**Engine lock:** engine.js md5 `d1598bec31a5dade5aaed9210609033d` · diagrams.js `060e34ff458bf24351fd688074504a21` (byte-identical before and after audit)

---

## 1. Issues Found

| # | Severity | Area | Finding |
|---|----------|------|---------|
| 1 | Low (cleanliness) | Dead code (JS) | `companyHeaderHTML()` — an orphaned function, never called anywhere. Leftover from the pre-Phase-2 report-header approach that was replaced by `runHeaderContent()`. |
| 2 | Low (cleanliness) | Dead code (CSS) | 10 orphaned CSS rules used **only** by the dead function above: `.rptHeader`, `.rptHL`, `.rptLogo`, `.rptLogoPh`, `.rptCo`, `.rptDept`, `.rptContact`, `.rptHR`, `.rptHR div`, `.rptFooter` (old footer, replaced by `.runFoot`). |

No other defects were found. Specifically, the following were checked and were already clean:
duplicate functions (none), duplicate CSS selectors (none), duplicate HTML ids/components (none),
broken imports/script refs (none), console/debugger statements in source (none), syntax errors (none),
runtime errors during report generation & all three exports (none), orphan CSS classes besides the two
dead-code items above (none).

## 2. Issues Fixed

| # | Fix | Verification |
|---|-----|--------------|
| 1 | Removed the dead `companyHeaderHTML()` function from app.js. | `node --check` passes; unused-function scan now returns NONE. |
| 2 | Removed the 10 orphaned `.rpt*` header/footer CSS rules from index.html. | Single well-formed `<style>` block; duplicate/orphan CSS scan returns NONE; top-level selectors 187 → 177. |

**Nothing else was changed.** The active running header/footer (`runHeaderContent`/`runFooterContent`
with `.rptWrap/.rptThead/.rptTfoot/.rptHeadCell/.rptFootCell` + `.runHdr/.runFoot`) is untouched and
verified still rendering. No engineering calculation, formula, material property, or the 11-step
sequence was modified.

## 3. Audit Results (all checks)

**Code integrity**
- No duplicate functions ✓  ·  No duplicate CSS ✓  ·  No duplicate HTML ids/components ✓
- No unused code / dead functions ✓ (after fix)  ·  No orphan components ✓ (after fix)
- No broken imports (engine.js, diagrams.js, app.js, manifest, icons all resolve) ✓
- No console.*/debugger in shipping source ✓  ·  No syntax errors (5 source files parse) ✓
- No runtime errors during report build or exports ✓

**Exports**
- PDF — browser/print path renders A4, 6 pages, opens OK ✓
- Word — opens; 15 tables, sections 1–11, 4 embedded diagrams, header PAGE/NUMPAGES + footer Page X of Y ✓
- Excel — opens; recalc success, 0 errors; 6 sheets (Project Information · Design Inputs · Slab · Beam · Stability · Summary); frozen headers; autofilter; auto column widths ✓

**Report / UI / PWA**
- Report generation — cover + 11 numbered sections + engineering conclusion panel build correctly ✓
- Printing — @media print rules (symmetric A4 margins, no broken tables, no orphan titles, consistent Arial) ✓
- Mobile & desktop layout — fluid via CSS Grid `auto-fill` (`repeat(auto-fill,minmax(230px,1fr))`) + `main{max-width:1250px;margin:0 auto}`; adapts to phone and desktop without fixed-width breakage ✓
- Offline PWA — service worker (install/fetch/activate) precaches app shell and serves offline with index.html fallback ✓
- Manifest — valid JSON; name/short_name/start_url/display/icons present; both icons exist ✓
- Service Worker — sw.js & sw-github.js both cache `adel-shoring-calc-v22`; registered from app.js ✓

**Calculation engine invariance (critical gate)**
- engine.js & diagrams.js are byte-identical before and after the audit (md5 unchanged) — calculations
  cannot have changed.
- Confirmed identical to pre-Phase-2 results: overall governing utilisation **0.9128**, **27 checks**,
  **ALL SAFE**, Overturning **FoS = 4.71 ≥ 1.5**.
- Material properties exact: Whitewood Fb = 7 → 7.7 N/mm² (×K8), Fv = 0.60 → 0.66 N/mm² (×K8);
  Aluminium Mallow = 7.7 kN·m, Vallow = 40 kN; Cuplock OD 48.3 / t 3.2 / A 453 / r 16 / SWL 42.94 kN;
  deflection limit L/360.
- 11-step sequence present and intact: Design Inputs · Load Calculations · Plywood · Whitewood ·
  Aluminum Beam · Cuplock Standard · Bracing · Wind Load · Combined Axial+Wind · Stability Review ·
  Final Summary.

## 4. Remaining Recommendations (optional, non-blocking)

1. **PDF page numbers (known browser limitation):** Chrome and LibreOffice do not render CSS `@page`
   margin-box content, so the "Page X of Y" number shows only in Paged-Media engines or when Chrome's
   own print "Headers and footers" toggle is on. Guaranteed page numbering already exists in the Word
   and Excel exports. No action required unless guaranteed in-browser PDF numbering becomes a hard
   requirement (would need a pagination library such as paged.js — a feature, out of QA scope).
2. **Explicit mobile breakpoint (optional):** the layout is already responsive via CSS Grid auto-fill;
   an explicit `@media (max-width:640px)` could be added later only if a bespoke phone layout is desired.
3. **Automated regression harness (process):** the manual golden-value check (overall 0.9128 / 27 checks
   / FoS 4.71) could be wired into a small committed test script for one-command regression on future edits.

## 5. Conclusion

The project is **stable and production-clean**. Two low-severity dead-code items were found and removed;
no functional, calculation, formula, or UI behaviour was affected. All exports (PDF, Word, Excel), report
generation, printing, responsive layout, and the offline PWA operate correctly, and the calculation engine
produces results **identical to before Phase 2**. **Status: PASS.**
