# Adel Shoring Calc PWA — v2.1 Stable
**Release name:** Adel Shoring Calc PWA v2.1 Stable
**Type:** Stable package — Phase 2 + 2.5 + Phase 3 (Tasks 1–2, single-page workflow)
**Role:** Manar Al-Eskan Senior Formwork Design Engineer
**Date:** 2026-07-05

## Locked engine (calculation integrity)
- engine.js  md5 = d1598bec31a5dade5aaed9210609033d
- diagrams.js md5 = 060e34ff458bf24351fd688074504a21
- Golden (defaults): overall 0.9128 · 27 checks · ALL SAFE · Overturning FoS 4.71 (≥ 1.5)
- Cache: adel-shoring-calc-v23

## Methodology (enforced)
11-step sequence: Design Inputs · Load Calculations · Plywood · Whitewood · Aluminum Beam ·
Cuplock Standard · Bracing · Wind Load · Combined Axial+Wind · Stability Review · Final Summary.
References: SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22.
Materials: Whitewood Fb 7 / Fv 0.60 (×K8 → 7.7 / 0.66); Aluminium Mallow 7.7 / Vallow 40;
Cuplock OD 48.3 / t 3.2 / A 453 / r 16 / SWL 42.94. Deflection L/360.
Always: equations, Pass/Fail tables, governing check, engineering conclusion.

## Verification (this package)
No duplicate code · no syntax errors · calculations identical to locked baseline ·
PDF OK (A4, 6 pages) · Word OK (15 tables, sec 1-11, 4 diagrams) · Excel OK (6 sheets, 0 errors) ·
PWA install OK (manifest valid, SW install/fetch/activate, shell precached).

## Contents
Sources (engine/diagrams/app/index/sw/sw-github/manifest/icons) + generated (all-in-one, single-file)
+ docs (PROJECT_STATUS, PROJECT_ROADMAP, UI_GUIDELINES, RELEASE_NOTES, QA_REPORT, RELEASE_v2.0/2.1,
PHASE1/PHASE2). CHECKSUMS.txt verifies every file.

## Restore / install
1. Unzip the package; confirm engine.js md5 = d1598bec31a5dade5aaed9210609033d.
2. GitHub deploy: upload index.html + sw.js; open in a fresh/Incognito tab; "Add to Home Screen" to install.
3. Offline single-file: open AdelShoringCalc-singlefile.html directly.
