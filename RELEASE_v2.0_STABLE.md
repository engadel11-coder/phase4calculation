# Adel Shoring Calc PWA — v2.0 Stable
**Release name:** Adel Shoring Calc PWA v2.0 Stable
**Type:** First stable release after Phase 2 + Phase 2.5 QA
**Role:** Manar Al-Eskan Senior Formwork Design Engineer
**Date:** 2026-07-05
**Rollback point:** YES — this is the designated rollback/restore baseline for all future development.

## Locked engine (calculation integrity)
- engine.js  md5 = d1598bec31a5dade5aaed9210609033d
- diagrams.js md5 = 060e34ff458bf24351fd688074504a21
- Golden result (defaults): overall utilisation 0.9128 · 27 checks · ALL SAFE · Overturning FoS 4.71 (≥ 1.5)
- Cache version: adel-shoring-calc-v22

## Design methodology (baked into this release)
Primary reference: Manar Al-Eskan Standard Calculation Note.
Mandatory 11-step sequence: 1 Design Inputs · 2 Load Calculations · 3 Plywood Check · 4 Whitewood Check ·
5 Aluminum Beam Check · 6 Cuplock Standard Check · 7 Bracing Check · 8 Wind Load Check ·
9 Combined Axial + Wind Check · 10 Stability Review · 11 Final Design Summary.
References: SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22.
Materials: Whitewood Fb 7 / Fv 0.60 N/mm² (×K8 → 7.7 / 0.66); Aluminium Mallow 7.7 kN·m / Vallow 40 kN;
Cuplock OD 48.3 / t 3.2 / A 453 / r 16 / SWL 42.94 kN. Deflection limit L/360.
Every note shows equations, Pass/Fail tables, governing check, and an engineering conclusion.

## What this release contains (Phase 2 + 2.5 complete)
- Professional report system: cover (7 sections), 11 numbered sections, result visualisation
  (PASS/FAIL/WARNING/SUCCESS, B&W-safe), engineering conclusion summary panel.
- Dynamic running header/footer from Company Profile.
- Exports: PDF (A4 print layout), Word (header/footer PAGE·NUMPAGES, 15 tables, sec 1-11, 4 diagrams,
  PDF-matched layout), Excel (6 sheets: Project Information · Design Inputs · Slab · Beam · Stability ·
  Summary; frozen headers, autofilter, auto column widths).
- Offline PWA: service worker + manifest, installable.
- Phase 2.5 QA: dead code removed, no duplicates, calc identical to pre-Phase-2. Status PASS.

## Restore instructions (rollback)
1. Download `Adel-Shoring-Calc-PWA-v2.0-Stable.zip`.
2. Unzip; confirm engine.js md5 = d1598bec31a5dade5aaed9210609033d before use.
3. For GitHub deployment: upload index.html + sw.js from the archive; open in a fresh/Incognito tab.
4. The bundled CHECKSUMS.txt lets you verify every file is byte-identical to this stable tag.
