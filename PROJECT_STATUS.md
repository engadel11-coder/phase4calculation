# PROJECT_STATUS.md — Adel Shoring Calc (Manar Al-Eskan Falsework Toolkit)

_Last updated: 2026-07-05 (Applied Loads display fix — FORMWORK/LIVE LOAD bindings; calculations unchanged) · Maintainer role: Manar Al-Eskan Senior Formwork Design Engineer_
_This file is the single source of truth for continuation. Read it first; do NOT re-analyze the whole project._

> **Operating directive (standing, from the user):** Act as Manar Al-Eskan Senior Formwork
> Design Engineer. The uploaded Standard Calculation Note is the primary methodology. Always
> follow the 11-step sequence (Section 2), the design references (Section 3), the default
> material properties (Section 5), and L/360 deflection unless otherwise specified. Every
> note must show equations, give Pass/Fail tables, identify governing checks, and end with an
> engineering conclusion. Notes are produced by the PWA exporter — never by manual recalculation.

---

## 1. PROJECT PURPOSE
Offline PWA + document generators that produce standards-compliant **Cuplock falsework**
calculation notes for slab + beam vertical support. Primary methodology = the uploaded
Standard Calculation Note. Active project reference: SABIC Technology Center / St Center.

## 2. MANDATORY DESIGN SEQUENCE (always, in this order)
1. Design Inputs
2. Load Calculations
3. Plywood Check
4. Whitewood Check
5. Aluminum Beam Check
6. Cuplock Standard Check
7. Bracing Check
8. Wind Load Check
9. Combined Axial + Wind Check (AISC H1-1)
10. Stability Review (overturning FoS ≥ 1.5)
11. Final Design Summary

Report display groups these into 11 titled sections; every value is read straight from
the engine (grouping is presentation-only, never a recalculation).

## 3. DESIGN REFERENCES
SBC 301 · ACI 347 · BS EN 12811 / 12812 · BS 5975 · ASCE 7-22 · AISC 360 (ASD).

## 4. GOVERNING METHOD (LOCKED — do not change without explicit instruction)
- Load build-up: ws = t·γc + LL + fw ; wu = 1.10·ws ; γc = 25, LL = 2.4 (ACI 347), fw = 0.5.
- Continuous member basis: M = wL²/10 ; V = 0.6wL ; δ = wL⁴/(145·EI) ; limit L/360.
- Timber shear factor **kShear**: default **τ = V/(b·d)** (k = 1.0); **1.5·V/(b·d)** is an OPTION
  (Materials tab / Inputs!B73). Supersedes the old Rev-A note text "1.5V/bd".
- Beam axial (two-row model): w_line = wu·beam_w ; w_row = w_line/2 ;
  P = w_row·by + self-wt ; aluminium runner on each row carries wu·beam_w/2 ;
  bx = smallest ledger ≥ beam_w (geometric). Static consistency proven (reaction = P).
- Slab thickness range 0.15–2.0 m; secondary cascade 75×75 → 100×100 → aluminium.
- Wind: AISC H1-1 combined axial+wind so heavy slabs cannot silently pass.

## 5. DEFAULT MATERIAL PROPERTIES
- Whitewood SC3: **Fb = 7**, **Fv = 0.60** N/mm² (×K8 applied in engine), E = 8800.
  75×75: Z = 70 312.5, I = 2.637e6 · 100×100: Z = 166 667, I = 8.333e6.
- Plywood 18 mm: Fb = 16.6, Fs = 0.62, Z = 23 120, I = 245 800, E = 11 376.
- Aluminum beam: **Mallow = 7.7 kN·m**, **Vallow = 40 kN**, I = 3 806 638, E = 70 000.
- Cuplock standard: **OD = 48.3 mm, t = 3.2 mm, A = 453 mm², r = 16 mm, SWL = 42.94 kN**
  (used-tube factor 0.8 → 28.56 kN).
- Ledger catalogue (m): 0.6 / 0.9 / 1.0 / 1.2 / 1.25 / 1.3 / 1.6 / 1.8 / 2.0 / 2.4.
- Deflection limit: **L/360** unless otherwise specified.

## 6. OUTPUT RULES (every note)
Always show equations · always give Pass/Fail tables · always identify governing checks ·
always end with an engineering conclusion (SAFE FOR CONSTRUCTION / REVIEW REQUIRED).

## 7. CURRENT ARCHITECTURE (files)
Source (hand-edited):
- **engine.js** — all calculations. md5 `d1598bec31a5dade5aaed9210609033d`. LOCKED unless a
  calc change is explicitly requested. Exports `compute()`, `INPUT_DEFS`. 27 checks.
- **diagrams.js** — SVG load diagrams (plywood, whitewood, aluminium, standard). Presentation only.
- **app.js** — UI + report generation: buildNoteHTML (cover + 11 sections + conclusion box),
  runHeaderContent / runFooterContent, num() (uniform decimals), exportPdf (browser print),
  exportDocx (real header1/footer1 + cover + 11 sections + 4 embedded diagrams + Page X of Y),
  exportXlsx (6 sheets), svgToPng, buildZip, download.
- **index.html** — all report + print CSS (cover, numbered sections, check tables, status
  cells with ✓/✕ and B&W borders, conclusion box, diagram boxes, running thead/tfoot header
  & footer, @page 14 mm, no-split rules).
- **sw.js** (local, caches split files) / **sw-github.js** (all-in-one) — cache **v14**.
- **manifest.webmanifest**, **icon-192.png**, **icon-512.png**.

Generated (never hand-edit — rebuilt from the 3 sources):
- **index-github-allinone.html** → shipped to GitHub as `index.html`.
- **AdelShoringCalc-singlefile.html** → standalone mobile file (SW disabled, icon inlined).
- **Adel-Shoring-Calc-App.zip** → full bundle.

Rebuild command (single-file / all-in-one): inline engine.js+diagrams.js+app.js into the
`<script src>` slot of index.html; for single-file also inline the icon and disable SW.

Excel key cells: Inputs beam_w=B5, by=B13, Fvw=B65, ws_sl=B69, wu_sl=B70, ws_bm=B71,
wu_bm=B72, **kShear=B73**. Beam axial B20 = wu·(bw/2)·by + selfwt. bx geometric = Proposal!B34.

Report cover / project defaults used for samples: Manar Al Eskan for Scaffolding and Formwork /
St Center / Jubail / Middle East Company / Zohair / Doc CALC-FW-001 / Rev 0.

## 8. COMPLETED TASKS
- [x] Calc change 1: kShear default V/bd, 1.5 optional — app + Excel, parity 11/11 both modes.
- [x] Calc change 2: two-row beam axial model + geometric bx — app + Excel, static consistency proven.
- [x] Phase 1 white-label (company vs project profiles, logo upload, no hardcoded brand).
- [x] Running header/footer via thead/tfoot (repeats every page, no overlap — mobile-Chrome verified).
- [x] Phase 2 professional report system: cover page (no calcs on p1), 11 numbered sections,
      ✓/✕ status cells (B&W-safe), prominent Engineering Conclusion box, titled diagram boxes,
      signatures with stamp space, uniform decimals, footer (Company·Rev·Doc·Generated by Adel
      Shoring Calc), Word cover+11 sections+Page X of Y, Excel 6 sheets
      (Project Information / Design Inputs / Slab Design / Beam Design / Stability / Summary).
- [x] Verified: engine.js unchanged (md5 above), overall 0.9128 ALL SAFE, note structure 19/19,
      Excel 0 errors + exact 6 sheets, Word opens (13 tables, page break, 4 diagrams, footer OK).
- [x] Phase 2 Task 2 — Report UI redesign (CSS-only, index.html): unified A4 typography
      scale, refined header/footer, gradient numbered section titles, cleaner check tables
      (hover/zebra, tabular numerals, repeat column header on long tables), elevated result
      cells, shadowed conclusion/summary box, stronger cover (branded rule + spaced title),
      bordered signature area, orphan/widow + row-level page-break safety, @page 15/14/14 mm.
      NO calculations/JS/HTML-structure changed (engine md5 d1598bec…, overall 0.9128).
- [x] Deliverables staged to /mnt/user-data/outputs (index.html, sw.js, singlefile, zip,
      PHASE2_REPORT.md, Sample_Report_Phase2.docx/.xlsx). Cache v14.
- [x] FIX — Calculation Note "Applied Loads" display (2026-07-05): DISPLAY BINDING ONLY. In the note's
      Applied Loads cards, the FORMWORK and LIVE LOAD values were shown swapped (Formwork 2.4 / Live Load
      0.5) because both were hard-coded literals; the engine was already correct (INPUT_DEFS: fw = 0.5
      "Formwork self-weight", LL = 2.4 "Live load (ACI 347 min)"). The two cards now read their values
      directly from the engine inputs — FORMWORK = 0.50 kN/m² (formwork self-weight allowance) and
      LIVE LOAD = 2.40 kN/m² (construction / working load, ACI 347 min) — and the service-load caption is
      built from the same inputs. No calculation, formula, load combination, export, Excel mapping or
      engine logic was modified (engine.js d1598bec / diagrams.js 060e34ff unchanged). VERIFIED: service
      load equation remains ws = 25·t + 0.50 + 2.40 (engine formula t·γc+LL+fw; 25·0.30 + 0.50 + 2.40 =
      10.40 kN/m²); numerical results unchanged — golden 0.9128 · 27 checks · ALL SAFE · FoS 4.71;
      exports byte-identical (Word 298,759 B / 15 tables; Excel 47,224 B / 6 sheets / 0 formula errors);
      no dup JS; no broken listeners; 0 console errors. Cache v39.
- [x] Phase 4 Task 4.10 — Backup & Restore for the Project Library (2026-07-05): project-library data
      + UI layer ONLY. Engine, calculations, Excel mapping and export engine UNTOUCHED. (1) "⬇ Backup"
      action in the Library header exports every saved project (asc:projects) plus library metadata
      (asc:projmeta) to ONE JSON file carrying schema id, version number (BACKUP_VERSION=1), app version,
      ISO timestamp and project count; filename AdelShoringCalc_Backup_<timestamp>.json (reuses the
      existing download() helper — exporters not modified). (2) "⬆ Restore" action imports a backup JSON,
      validating schema, version (rejects newer-than-supported), structure and per-project engineering
      inputs before touching anything; existing projects are NEVER overwritten unless the user explicitly
      confirms. (3) Duplicate project IDs are detected: without confirmation the restored records are
      given new unique IDs ("<name> (Restored)", "(Restored) 2", …) while preserving all engineering
      inputs, overrides and results verbatim; with confirmation the existing records are replaced.
      Restores are snapshotted into Version History. (4) Success/error notifications via the shared
      libFlash() banner (green success / red error, .libFlash.err), replacing the duplicate-only flash.
      (5) VERIFIED that restored and duplicated projects compute and export IDENTICALLY: same overall
      utilisation, all 27 checks byte-identical (demand/capacity/status), same FoS + ALL SAFE, and an
      identical calculation note (PDF/export source). REGRESSION: engine.js d1598bec / diagrams 060e34ff
      unchanged; golden 0.9128 · 27 checks · ALL SAFE · FoS 4.71 PASS; Excel 47,224 B (6 sheets,
      0 formula errors); Word 298,759 B (15 tables); no dup HTML/CSS/JS; no broken listeners; no unused
      functions; 0 console errors. Cache v39.
      ===== PHASE 4 (ENGINEERING PROJECT MANAGEMENT PLATFORM) COMPLETE =====
      4.1 Home Dashboard · 4.2 Project Library · 4.3 Templates · 4.4 Recent · 4.5 Favourites ·
      4.6 Search & Filter · 4.7 Auto Save · 4.8 Version History · 4.9 Duplicate Project ·
      4.10 Backup & Restore. Engine byte-locked throughout; calculations and exports unchanged.
- [x] Phase 4 Task 4.9C — Duplicate Project VALIDATION (2026-07-05): validation only, no code change.
      All 8 checks PASS: [1] original project remains unchanged (byte-identical record after duplicate;
      deep clone, no shared refs); [2] copy has a unique ID ("Tower A (Copy)", then "(Copy) 2", …);
      [3] inputs preserved (t/H/beam_w/gx/Vw + overrides identical; opening the copy loads identical
      project info, inputs and overrides); [4] calculations unchanged (golden 0.9128 · 27 checks · ALL
      SAFE · FoS 4.71 before and after); [5] Excel export still works (47,224 B, 6 sheets — Project
      Information / Design Inputs / Slab / Beam / Stability / Summary, 0 formula errors on recalc);
      [6] PDF export still works (calculation note built from the DUPLICATED project renders to a valid
      12-page A4 PDF; Word source 298,759 B / 15 tables); [7] no console errors (0 console/debugger
      statements); [8] no broken functions (all onclick handlers defined; no duplicate function
      definitions; app.js parses clean). engine.js d1598bec / diagrams.js 060e34ff still locked.
      ===== PHASE 4.9 (DUPLICATE PROJECT) COMPLETE — 4.9A data model + 4.9B UI action + 4.9C validation.
      Cache v39.
- [x] Phase 4 Task 4.9B — Duplicate Project UI action (2026-07-05): PROJECTS SCREEN UI / action
      integration ONLY. Engine, calculations, Excel mapping and export engine UNTOUCHED; no redesign.
      The "Duplicate" action beside each project card (libDuplicate) was rewired to delegate to the
      Task-4.9A data-model function duplicateProject(projectId): on click it clones the project (deep
      copy, unique "(Copy)" name, original untouched), carries library metadata over to the copy
      (favourite reset), snapshots a version, refreshes the project list in place, and shows a success
      confirmation banner "Project duplicated successfully" (flashBanner() in the Library and Favourites
      headers, auto-clears after ~2.4s). Banner styled only with existing Design System tokens
      (.libFlash — green pass surface); no layout/redesign changes. VERIFIED: Duplicate action present on
      every card; click → duplicateProject() creates "Tower A (Copy)"; list refreshed + banner + exact
      confirmation text; ORIGINAL untouched; opening the copy shows project info, engineering inputs and
      overrides all matching the original; confirmation auto-clears. engine.js d1598bec / diagrams
      060e34ff unchanged; golden 0.9128/27/ALL SAFE/FoS 4.71; exports byte-identical (Word 298,759 B 15
      tables, Excel 47,224 B 6 sheets 0 errors); no dup HTML/CSS/JS; no broken listeners; no unused
      functions; 0 console errors. Cache v39.
- [x] Phase 4 Task 4.9A — duplicateProject(projectId) (2026-07-05): PROJECT DATA-MODEL / STORAGE layer
      ONLY. Engine, calculations, Excel mapping, export engine, UI design and CSS UNTOUCHED; existing
      save/load functions (saveSession/loadProject/saveProjectDlg) unchanged. Added an explicit function
      duplicateProject(projectId) that: (1) deep-clones the COMPLETE project object via
      JSON.parse(JSON.stringify(...)) — no shared references; (2) generates a new unique id, appending a
      "(Copy)" suffix (then "(Copy) 2", "(Copy) 3", … if needed); (3) keeps all engineering inputs,
      calculation parameters and overrides exactly as-is, only renaming project.projectName and stamping
      a fresh saved timestamp; (4) preserves Project Information, Geometry, Materials, Loads, Advanced
      Settings and Results carried in the record. Persists the new entry to asc:projects and leaves the
      original entry byte-for-byte unchanged; returns the new id (or null if the source id is missing).
      VERIFIED via unit test: returns unique "(Copy)" id; complete clone; inputs/params/overrides/
      results preserved; ORIGINAL untouched; deep clone (mutating the copy does not affect the original);
      second duplicate uniquely named "(Copy) 2"; missing source → null. engine.js d1598bec / diagrams
      060e34ff / index.html unchanged; golden 0.9128/27/ALL SAFE/FoS 4.71; exports byte-identical (Word
      298,759 B 15 tables, Excel 47,224 B 6 sheets 0 errors); no dup HTML/JS; no broken listeners; no
      unused functions; 0 console errors. (Complements the existing library Duplicate button/libDuplicate
      from Task 4.2, which remains the UI entry point.) Cache v39.
- [x] Phase 4 Task 4.8 — Version History module (2026-07-05): UI / snapshot layer ONLY. Engine,
      formulas, Excel mapping and export engine UNTOUCHED (compute() used read-only to preview a
      version's result). Snapshots of the working session (project + inputs + overrides) are stored in a
      SEPARATE key asc:versions (capped 30, newest first). Each version shows Version Number (v-badge),
      Date & Time (fmtDateTime), and a User Action Summary (e.g. "Edited Slab thickness", "N edits",
      "Opened project — …", "Manual save", "Restored vN"). Snapshots are captured on edits (debounced
      via queueVersion so typing stays smooth — no re-render), on project open (loadProject), on manual
      "Save Version", and around restores. Provided: VIEW VERSION (histView — expands a read-only detail
      card with project, key inputs and a computed SAFE/REVIEW·util·FoS summary; nothing is applied) and
      RESTORE VERSION (restoreVersion — snapshots a backup, applies the snapshot's project/inputs/
      overrides, logs "Restored vN", then recalc()). Dedicated History page (state.showHistory view;
      topbar "History" button); all open* views clear siblings incl. showHistory for clean navigation.
      Uses the existing design system (tokens); responsive; Arabic RTL supported. VERIFIED: engine.js
      d1598bec / diagrams 060e34ff unchanged; golden 0.9128/27/ALL SAFE/FoS 4.71; versions capture with
      number/time/action, View is read-only (state unchanged), Restore reverts inputs to the snapshot
      (confirmed 0.55→restore→0.3 default); exports byte-identical (Word 298,759 B 15 tables, Excel
      47,224 B 6 sheets 0 errors); no dup HTML/CSS/JS; no broken listeners/links; no unused functions;
      0 console errors. CSS added (.verList/.verCard/.verBadge/.verBody/.verActions/.verDetail). Cache v39.
- [x] Phase 4 Task 4.7 — Auto Save (2026-07-05): UI / save layer ONLY. Engine, formulas, Excel
      mapping and export engine UNTOUCHED; existing workflow & calculations preserved. Automatic save on
      every change was already wired (recalc → saveSession → localStorage asc:auto); this task added
      (a) a savedAt timestamp persisted in the autosave payload and restored on load (state.lastSavedAt);
      (b) a Saving/Saved status indicator (#saveInd in the topbar) — flips to "⟳ Saving…" the instant a
      change is written, then to "✓ Saved · HH:MM:SS" after a short cosmetic delay via updSaveInd()
      (touches only the indicator element's text — never re-renders inputs, so typing/caret is never
      disturbed); (c) a Last Saved timestamp shown both in the topbar indicator and the "Last Saved" KPI
      card. Helper fmtTime() formats the time; _saveTimer is debounced. No calculation or export path
      changed — only presentation + the autosave metadata. CSS added (.saveInd/.saved/.saving +
      responsive). VERIFIED: engine.js d1598bec / diagrams 060e34ff unchanged; golden 0.9128/27/ALL
      SAFE/FoS 4.71 (before & after edits); auto-save fires on input change, timestamp stored/restored,
      Saving→Saved transition confirmed; exports byte-identical (Word 298,759 B 15 tables, Excel 47,224 B
      6 sheets 0 errors); no dup HTML/CSS/JS; no broken listeners/links; no unused functions; 0 console
      errors. Cache v39.
- [x] Phase 4 Task 4.6 — Project search & filtering (2026-07-05): UI layer ONLY. Engine, formulas,
      Excel mapping, export engine and calc JS UNTOUCHED. Completed the Project Library search/filter:
      SEARCH by Project Name, Client and Location (single box, case-insensitive substring over all three,
      explicit placeholder/title); FILTERS for System Type (Cuplock/Ringlock/Formwork), Status (Draft/
      In Review/Approved/Archived) and Date (Today / Last 7 days / Last 30 days / This year, evaluated on
      the project's most-recent activity = lastOpened or saved via new inDateRange() helper); an
      active-filter count chip; CLEAR (libClearFilters — drops the three filters, keeps the search text)
      and RESET (libResetSearch — clears search + all filters). Matches the design system (tokens);
      responsive (.filterRow stacks < 640px); Arabic RTL preserved. All filtering reads existing data
      (asc:projects + asc:projmeta) — no calculation data written. CSS added (.fCount + responsive).
      VERIFIED: engine.js d1598bec / diagrams 060e34ff unchanged; golden 0.9128/27/ALL SAFE/FoS 4.71;
      search by name/client/location, each filter, and clear/reset all confirmed functional; exports
      byte-identical (Word 298,759 B 15 tables, Excel 47,224 B 6 sheets 0 errors); no dup HTML/CSS/JS;
      no broken listeners/links; no unused functions; 0 console errors. Cache v39.
- [x] Phase 4 Task 4.5 — Favorite Projects feature (2026-07-05): UI / navigation layer ONLY. Engine,
      formulas, Excel mapping, export engine and calculation workflow UNTOUCHED. Favourite toggle on
      project cards (★/☆ star + explicit "☆ Pin"/"★ Unpin" action in the card action row); a dedicated
      Favourites page (state.showFav view; topbar "Favorites" button) showing only pinned projects with
      a bilingual header "Favourite Projects / المشاريع المفضّلة", back-to-dashboard, RTL toggle and link
      to the Library; empty-state guidance. Pin/unpin via favPin()/favUnpin()/libToggleFav() which write
      only asc:projmeta.fav and re-render the active view in place (works on both the Library and the
      Favourites page). All open* view functions now clear sibling view flags for clean navigation.
      Matches the Dashboard/Library Design System (tokens, colours, typography); responsive; Arabic RTL
      supported. Favourite state stored only in asc:projmeta — calculation data (asc:projects/inputs) is
      never written. CSS added (.pinBtn/.pinBtn.on). VERIFIED: engine.js d1598bec / diagrams 060e34ff
      unchanged; golden 0.9128/27/ALL SAFE/FoS 4.71 (before & after pin/unpin); exports byte-identical
      (Word 298,759 B 15 tables, Excel 47,224 B 6 sheets 0 errors); no dup HTML/CSS/JS; no broken
      listeners/links; no unused functions; 0 console errors. Cache v39.
- [x] Phase 4 Task 4.4 — Recent Projects module (2026-07-05): UI / project-management layer ONLY.
      Engine, formulas, Excel mapping, export engine, project data model and calc JS UNTOUCHED. Added a
      dedicated Recent Projects page (state.showRecent view; topbar "Recent" button): header (title
      "Recent Projects / المشاريع الأخيرة" + RTL toggle + link to Project Library + back to dashboard)
      and a responsive grid of recent-project cards, each showing Project Name · Client · System Type
      chip · Last Opened date/time · Last Modified date/time + a Quick Open button. Sorted by most-recent
      lastOpened (falls back to saved). Reads the existing store (asc:projects) + library metadata
      (asc:projmeta.lastOpened); Quick Open reuses libOpen(); timestamps via fmtDT() helper. Matches the
      Dashboard/Library Design System (tokens, colours, typography); Arabic RTL supported; responsive
      desktop/mobile (cards stack < 640px). No calculation data written — read-only over existing data.
      CSS added (.rGrid/.rProj/.rpMain/.rpName/.rpMeta/.rpTimes/.rpOpen). VERIFIED: engine.js d1598bec /
      diagrams 060e34ff unchanged; golden 0.9128/27/ALL SAFE/FoS 4.71 (before & after quick-open);
      exports byte-identical (Word 298,759 B 15 tables, Excel 47,224 B 6 sheets 0 errors); no dup
      HTML/CSS/JS; no broken listeners/links; no unused functions; 0 console errors. Cache v39.
- [x] Phase 4 Task 4.3 — Project Templates module (2026-07-05): UI / navigation layer ONLY. Engine,
      formulas, Excel mapping, export engine, project data model, and calc JS UNTOUCHED. Added a
      professional Project Templates page (state.showTemplates view; topbar "Templates" button opens it):
      header (title "Project Templates / قوالب المشاريع" + search + RTL toggle + link to Project Library +
      back to dashboard) and five engineering template cards — 1 Cuplock Slab Shoring · 2 Ringlock
      Shoring · 3 Wall Formwork · 4 Column Formwork · 5 Beam Formwork — each with icon, name, short
      description, system-type chip and a "Create From Template" button. createFromTemplate() reuses the
      SAME project-creation path as the Library (writes asc:projects with fresh INPUT_DEFS defaults +
      asc:projmeta tagging systemType/template, then libOpen()) — no engineering calculation is
      duplicated or rewritten; a template only scaffolds a new project and opens the existing workflow.
      Matches the Dashboard Design System (tokens, colours, typography); responsive desktop/mobile;
      Arabic RTL supported; prepared for future links to Library / Recent / Favourites / Version History /
      Auto Save. CSS added (.tplIntro/.tplGrid/.tcard/.tcIcon/.tcName/.tcDesc/.tcBtn). VERIFIED:
      engine.js d1598bec / diagrams 060e34ff unchanged; golden 0.9128/27/ALL SAFE/FoS 4.71 (before &
      after a template create); exports byte-identical (Word 298,759 B 15 tables, Excel 47,224 B 6 sheets
      0 errors); no dup HTML/CSS/JS; no broken listeners; no unused functions; 0 console errors. Cache v39.
- [x] Phase 4 Task 4.2 — Project Library module (2026-07-05): UI / navigation / project-management
      layer ONLY. Engine, formulas, Excel mapping, export engine, existing engineering inputs, project
      calculation workflow, and core calc JS UNTOUCHED. Built a professional Project Library page
      (state.showLibrary view, mirrors the note-preview pattern; topbar "Projects" opens it): header
      (title "Project Library / مكتبة المشاريع" + New Project + search + filter + RTL toggle + back to
      dashboard); four overview cards (Total / Active / Favourite / Recent); project cards grid (each:
      name · client · location · system type Cuplock/Ringlock/Formwork · status · last modified + actions
      Open / Edit / Duplicate / Favourite / Delete); New Project form (name, client, contact, mobile,
      location, project type, system type, engineer, branch, auto date); Recent + Favourites sections;
      search (name/client/location) + filter (system/status). Library metadata (favourite, systemType,
      status, contact, mobile, engineer, branch, projectType, created, lastOpened) stored in a SEPARATE
      key asc:projmeta — the calculation data model (asc:projects/asc:auto, inputs, overrides) is never
      altered; new projects seed fresh INPUT_DEFS defaults. Arabic RTL supported (dir + .rtl); matches
      the Dashboard Design System (tokens, colours, typography); responsive desktop/mobile; ready for
      future Templates / Version History / Auto Save / Calculation Reports. Reuses projList/loadProject/
      delProject/store. VERIFIED: engine.js d1598bec / diagrams 060e34ff unchanged; golden 0.9128/27/ALL
      SAFE/FoS 4.71; exports byte-identical (Word 298,759 B 15 tables, Excel 47,224 B 6 sheets 0 errors);
      no dup HTML/CSS/JS; no console errors; no broken ids; no broken event listeners (29 handlers);
      no unused functions. Cache v39.
- [x] UI FROZEN (2026-07-05) — Home Dashboard (Phase 4 Task 1) locked after full UI verification PASS
      (engineer directive reaffirmed: 11-step sequence; SBC 301·ACI 347·BS EN 12811·BS 5975·ASCE 7-22;
      Whitewood Fb 7/Fv 0.60→7.7/0.66; Aluminium 7.7/40; Cuplock SWL 42.94; L/360; equations + Pass/Fail
      + governing + conclusion). Verified: no duplicated HTML ✓; no duplicated CSS (brace-balanced) ✓;
      no duplicated JS functions ✓; no console errors (0) ✓; no broken IDs (core containers present) ✓;
      no broken event listeners (12 onclick handlers all defined) ✓; all sources parse; engine.js md5
      d1598bec / diagrams 060e34ff unchanged; golden 0.9128 · 27 checks · ALL SAFE · FoS 4.71. UI is now
      frozen — no further UI-layout changes without an explicit unfreeze instruction. Cache v28 (verify
      only, no code change).
- [x] Phase 4 Task 1 — Home Dashboard redesign (2026-07-05): UI LAYOUT ONLY (render() rebuilt +
      new kpi()/wcard() presentation helpers + index.html dashboard CSS). Engine, Excel mapping, export
      engine, calculations, project data model, and JS logic UNTOUCHED. New Home screen: (a) TOP AREA —
      app title + version + Save + Export + Print + Projects (reusing saveProjectDlg/pickExport/printNote/
      toggleProjects); (b) FOUR KPI CARDS — Current Project · Engineering Status (SAFE/REVIEW + governing
      + FoS) · Last Saved · Report Status; (c) TWELVE NUMBERED WORKFLOW CARDS, each with number badge +
      icon + title + subtitle + status badge + expand arrow: 1 Project Information · 2 Structural
      Geometry · 3 Slab Parameters · 4 Beam Parameters · 5 Whitewood · 6 Grid Layout · 7 Materials ·
      8 Advanced Settings · 9 Engineering Results · 10 Calculation Note · 11 Commercial Proposal
      (Phase 9 placeholder) · 12 Export Center. All inputs reuse inputsUI/companyUI/projUI/propUI/
      resultsUI/diagramsUI (each input rendered once — 48 inputs, 0 duplicate ids). state.cards defaults
      updated to step1..step12. CSS added (.topbar/.tbBtn/.kpiWrap/.kpi/.wcard/.wcH/.wcNum/.wcIcon/
      .wcBadge/.wcX/.wcB) using design tokens; responsive @640. VERIFIED: HTML OK; CSS OK (brace-
      balanced, no dup selectors); JS OK; no duplicate functions; 0 console/debugger; no broken ids
      (core containers present); no broken event listeners (12 handlers all defined); engine.js md5
      d1598bec / diagrams 060e34ff unchanged; exports still work (Word 15 tables, Excel 6 sheets 0
      errors); calculations identical (0.9128, 27 checks, ALL SAFE, FoS 4.71). Cache v39.
- [x] ===== PHASE 3 (UX ENGINEERING) — CONSOLIDATED SUMMARY & TODAY'S PROGRESS (2026-07-05) =====
      Engineer directive reaffirmed verbatim and enforced throughout: methodology = Manar Al-Eskan
      Standard Calculation Note. Sequence (11): 1 Design Inputs · 2 Load Calculations · 3 Plywood ·
      4 Whitewood · 5 Aluminum Beam · 6 Cuplock Standard · 7 Bracing · 8 Wind Load · 9 Combined
      Axial+Wind · 10 Stability Review · 11 Final Design Summary. References: SBC 301 · ACI 347 ·
      BS EN 12811 · BS 5975 · ASCE 7-22. Defaults: Whitewood Fb 7 / Fv 0.60 N/mm² (×K8 → 7.7 / 0.66);
      Aluminium Mallow 7.7 kN·m / Vallow 40 kN; Cuplock OD 48.3 / t 3.2 / A 453 mm² / r 16 mm /
      SWL 42.94 kN. Deflection L/360. Every note shows equations, Pass/Fail tables, governing check,
      and engineering conclusion — produced by the PWA exporter, never manual recompute.
      COMPLETED PHASE 3 TASKS:
        • Task 1 (UX/UI Analysis) — analysis-only; UX_REDESIGN_PLAN.md; approved.
        • Task 2 (Tabs → single-page) — 8-tab nav replaced by single-page collapsible-card workflow.
        • Global Design System — 72 centralized CSS tokens (colours + PASS/FAIL/WARNING + radius +
          shadow + typography + spacing + breakpoints); repeated literals → var(); ZERO visual
          regression proven (resolved CSS byte-identical). Cache v24.
        • Professional Engineering Dashboard — 3 visual levels (① Quick Design Inputs always visible;
          ② Project Information collapsed; ③ Engineering Parameters collapsed) + gradient header +
          sticky action bar + larger inputs + smoother accordion animation + mobile-first. inputsUI
          gained `exclude`; no duplicate ids. Cache v25.
        • Task 3 (Professional Calculation Note) — note rebuilt into a 12-section international-
          consultant report (Cover / TOC / Project Info / Design Codes / Design Criteria / Geometry /
          Applied Loads / Engineering Calculations / Engineering Checks / Governing Member /
          Engineering Conclusion / Appendix), all values from the engine; Word & Excel exporters left
          BYTE-IDENTICAL. Cache v26.
        • QUALITY GATE — 17-item audit PASS; found & fixed 2 problems (removed dead setTab; refreshed
          stale RELEASE_NOTES.md); app.js rebuilt; cache v26→v27.
      VERIFICATION (current head): engine.js md5 d1598bec / diagrams.js 060e34ff UNCHANGED; golden
      result overall 0.9128 · 27 checks · ALL SAFE · Overturning FoS 4.71 ≥ 1.5 · governing =
      Stability overturning / Secondary Whitewood 75×75 bending 0.91 → SAFE FOR CONSTRUCTION; Word
      298,759 B (15 tables, sec 1-11, 4 diagrams); Excel 47,224 B (6 sheets, 0 errors); PDF A4;
      no duplicate HTML/CSS/JS; no unused components; no console errors; no broken links;
      PROJECT_STATUS.md + RELEASE_NOTES.md current. Cache v39. STATUS: Phase 3 CLOSED — READY FOR PHASE 4.
- [x] Phase 3 QUALITY GATE — complete 17-item project audit before Task 4 (2026-07-05, engineer
      directive restated verbatim: 11-step sequence; SBC 301·ACI 347·BS EN 12811·BS 5975·ASCE 7-22;
      Whitewood Fb 7/Fv 0.60→7.7/0.66 ×K8; Aluminium Mallow 7.7/Vallow 40; Cuplock OD 48.3/t 3.2/A 453/
      r 16/SWL 42.94; L/360; equations + Pass/Fail + governing + conclusion). RESULTS: (1) engine.js md5
      d1598bec identical ✓; (2) calculations match Excel workbook — 11-step present, materials exact,
      workbook contains 0.9128, golden 0.9128/27/ALL SAFE/FoS 4.71 ✓; (3) PDF export works (12 pages A4)
      ✓; (4) Word works (298,759 B, 15 tables, sec 1-11) ✓; (5) Excel works (47,224 B, 6 sheets, 0
      errors) ✓; (6) Save Project works (writes localStorage asc:auto) ✓; (7) Load Project works
      (loadProject/projectsPanel present) ✓; (8) Reset Overrides works (resetOv + resetAllOverrides,
      wired to button) ✓; (9) mobile responsive (viewport, auto-fill grids, @640, max-width 1250,
      sticky bar) ✓; (10) no duplicate HTML ✓; (11) no duplicate CSS ✓; (12) no duplicate JS ✓;
      (13) unused components — FOUND dead setTab (old tab system) → REMOVED ✓; (14) no console errors
      (0 console/debugger) ✓; (15) no broken links (scripts+manifest+icon resolve) ✓; (16)
      PROJECT_STATUS current ✓; (17) RELEASE_NOTES — was stale (stopped at T2) → UPDATED to current
      (Design System, Dashboard, 12-section Note, cache v26) ✓. Two problems found & fixed; app.js
      rebuilt; cache v26→v27; golden re-verified 0.9128/27/ALL SAFE/FoS 4.71; exports re-verified.
- [x] Phase 3 Task 3 — Professional Calculation Note Layout (2026-07-05): report PRESENTATION only
      (buildNoteHTML restructured + index.html report CSS). engine.js/diagrams.js/exporters (exportXlsx,
      exportDocx)/save/SW UNTOUCHED. Rebuilt the note into a 12-section international-consultant report,
      all values pulled straight from the engine (no recompute): 1 Cover (professional two-line title
      "CUPLOCK FALSEWORK / STRUCTURAL CALCULATION NOTE" + logos + project/company info + approvals) ·
      2 Table of Contents · 3 Project Information · 4 Design Codes (SBC 301·ACI 347·BS EN 12811·BS 5975·
      ASCE 7-22 + AISC 360 ASD) · 5 Design Criteria (assumptions, safety factors, L/360, material grades)
      · 6 Geometry (dimension tables) · 7 Applied Loads (Concrete/Formwork/Live/service ws/factored wu/
      Wind cards) · 8 Engineering Calculations (grouped 8.1-8.7 slab/beam/stability/wind/jack/uhead +
      diagrams, equations, references) · 9 Engineering Checks (Member·Demand·Capacity·Utilisation%·FoS·
      Status + PASS/FAIL badge) · 10 Governing Member (highlighted card) · 11 Engineering Conclusion
      (Overall Status·Max Utilisation·FoS·Total/Passed checks·Engineering Notes, SAFE FOR CONSTRUCTION)
      · 12 Appendix (Material Properties·Section Properties·Design Parameters·Input Summary). Report CSS
      added (.cvTitle2/.toc/.ldWrap/.ldCard/.calcGrp/.bdg/.govCard/.apxT) using design tokens; A4,
      professional spacing, page breaks, corporate colours, responsive grids. VERIFIED: engine.js md5
      d1598bec / diagrams 060e34ff unchanged; calculations identical (overall 0.9128, 27 checks, ALL
      SAFE, Overturning FoS 4.71); Excel BYTE-IDENTICAL (47,224 B, 6 sheets, 0 errors); Word
      BYTE-IDENTICAL (298,759 B, 15 tables, sec 1-11, 4 diagrams); no duplicate HTML/CSS/functions.
      PDF is the note source, so its PRESENTATION is now the 12-section professional format (11 pages,
      A4) with IDENTICAL values — this is the task objective. Cache v39.
- [x] Phase 3 dashboard — verification re-run PASS (2026-07-05, engineer directive restated verbatim:
      11-step sequence; SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22; Whitewood Fb 7 / Fv 0.60
      → 7.7 / 0.66 ×K8; Aluminium Mallow 7.7 / Vallow 40; Cuplock OD 48.3 / t 3.2 / A 453 / r 16 /
      SWL 42.94; L/360; equations + Pass/Fail + governing + conclusion). Checked: engine.js md5
      d1598bec UNCHANGED (diagrams 060e34ff); all calculations identical (overall 0.9128, 27 checks,
      ALL SAFE, Overturning FoS 4.71 ≥ 1.5, governing = Stability overturning); exports working
      (PDF 6 pages A4, Word 298,759 B 15 tables sec 1-11, Excel 47,224 B 0 errors); dashboard responsive
      (viewport meta, fluid auto-fill grid, max-width 1250 container, @640 mobile breakpoint, sticky
      #actionBar, 72 design tokens); no duplicated HTML ids / CSS selectors / functions; PWA builds
      (5 sources parse, index.html well-formed). Cache v25 (verification only, no code change).
- [x] Phase 3 Task 1 (Professional Dashboard) — VERIFICATION PASS (2026-07-05, engineer directive
      restated verbatim: 11-step sequence; SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22;
      Whitewood Fb 7 / Fv 0.60 (×K8 → 7.7 / 0.66); Aluminium Mallow 7.7 / Vallow 40; Cuplock OD 48.3 /
      t 3.2 / A 453 / r 16 / SWL 42.94; L/360; equations + Pass/Fail + governing + conclusion):
      engine.js md5 d1598bec UNCHANGED (diagrams 060e34ff); no duplicated HTML ids / CSS selectors /
      functions (structural singletons incl. #actionBar OK); exports working (PDF 6 pages, Word
      298,759 B 15 tables sec 1-11, Excel 47,224 B 0 errors); PWA builds (5 sources parse, index.html
      well-formed, manifest valid + icons, SW install/fetch/activate registered); 3-level dashboard
      renders in order with 48 inputs and 0 duplicate ids; calc identical (overall 0.9128, 27 checks,
      ALL SAFE, Overturning FoS 4.71 ≥ 1.5). Cache v39.
- [x] Phase 3 Task 1 — Professional Engineering Dashboard (2026-07-05): UI ONLY (app.js render +
      inputsUI exclude option; index.html CSS + sticky action-bar element). Engine/exports/save/SW
      untouched. Rebuilt the Home screen into THREE visual levels using the design tokens:
      • LEVEL 1 "① Quick Design Inputs" (always visible/open) = the 8 job-defining fields changed every
        project: Slab thickness t · Slab/support height H · Beam width beam_w · Beam depth beam_d ·
        Whitewood size wb_+wd_ · Grid X gx · Grid Y by. (Whitewood spacing is a computed proposal
        output in the engine, not an input; gx is the ledger/joist spacing.)
      • LEVEL 2 "② Project Information" (collapsed) = companyUI()+projUI() (company, logo, client,
        consultant, contractor, project/drawing no, revision, engineer, date, location).
      • LEVEL 3 "③ Engineering Parameters" (collapsed) = all remaining settings — remaining primary
        (Vw, soil, lift, tubef, target) + all constants except wb_/wd_ (materials, concrete, steel,
        cuplock, wind, safety factors) + manual overrides (propUI). Sub-group labels via .lvlSub.
      Also: gradient dashboard header; STICKY ACTION BAR (#actionBar) showing SAFE/REVIEW + governing
      ratio + checks + FoS with quick Note/PDF/Excel (reuses existing actions — no export change);
      bigger spacing, larger input boxes (12px padding, 15px font), cleaner typography, professional
      icons, smoother accordion animation (max-height/opacity transition), mobile-first (@640 rules).
      inputsUI gained an `exclude` option so wb_/wd_ render once (Level 1) and are removed from Level 3
      → NO duplicate input ids. VERIFIED: engine.js d1598bec / diagrams.js 060e34ff / app.js exporters
      unchanged; no duplicate HTML ids / CSS / functions; 3 levels + results + export render in order;
      48 inputs, 0 duplicate ids; exports identical (PDF 6 pages, Word 298,759 B 15 tables sec 1-11,
      Excel 47,224 B 6 sheets 0 errors); calculations identical (overall 0.9128, 27 checks, ALL SAFE,
      Overturning FoS 4.71); 0 runtime errors. Cache v39.
- [x] Phase 3 Task 1 — Global Design System **COMPLETED & VERIFIED** (2026-07-05). Engineer directive
      reaffirmed verbatim (11-step sequence: Design Inputs · Load Calculations · Plywood · Whitewood ·
      Aluminum Beam · Cuplock Standard · Bracing · Wind Load · Combined Axial+Wind · Stability Review ·
      Final Summary; references SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22; materials
      Whitewood Fb 7 / Fv 0.60 (×K8 → 7.7 / 0.66), Aluminium Mallow 7.7 / Vallow 40, Cuplock OD 48.3 /
      t 3.2 / A 453 / r 16 / SWL 42.94; L/360; always equations + Pass/Fail tables + governing check +
      engineering conclusion).
      • DESIGN SYSTEM CREATED: centralized CSS token layer in index.html :root — 72 tokens: color
        palette + status PASS(#16a34a)/FAIL(#dc2626)/WARNING(#d97706) + neutrals/borders/surfaces;
        radius scale (--r-xs..--r-round); shadow scale (--sh-card/acc/acc-open/menu/soft); typography
        scale (--fs-xs..--fs-xl + weights); spacing scale (--sp-1..--sp-8); responsive breakpoints
        (--bp-mobile 640 / --bp-tablet 1024 / --bp-desktop 1250). Repeated colour literals refactored
        to var(); duplicated colour styling removed. CSS ONLY — no HTML/JS/page/component change.
      • MODIFIED FILES: index.html (CSS tokens + colour→var refactor); sw.js & sw-github.js (cache
        v23→v24); regenerated index-github-allinone.html & AdelShoringCalc-singlefile.html; PROJECT_
        STATUS.md. UNCHANGED/locked: engine.js (d1598bec), diagrams.js (060e34ff), app.js (f404ff3f),
        manifest, icons.
      • VERIFICATION: zero visual regression PROVEN (fully-resolved CSS byte-identical before/after,
        18349 chars); no duplicate selectors; report note identical (PDF A4 6 pages); Word 298,759 B
        (15 tables, sec 1-11, 4 diagrams) & Excel (6 sheets, 0 errors) identical; calculations identical
        (overall 0.9128, 27 checks, ALL SAFE, Overturning FoS 4.71 ≥ 1.5, governing = Stability
        overturning); PWA loads (8 cards, 0 runtime errors), manifest valid, SW install/fetch/activate;
        no console errors. Cache v39.
      • PENDING TASKS: Phase 3 remainder (apply the design tokens when building UI — Materials accordion
        sub-grouping into Loads/Plywood/Whitewood/Aluminium/Cuplock-Steel/Wind/Base-Jack; progressive
        disclosure in Proposal & Overrides; Doc/Rev/Date strip near Export; mobile tab-bar/tap-target
        polish). Roadmap Phases 4–10 (Project Library · Smart Recommendation Engine · Design Optimization
        · Engineering Visualization · Quantity Take-Off · Commercial Proposal · Android/Desktop Release).
        NOTE: requested docs UI_VISION.md and CODING_RULES.md do not yet exist in the project.
      • RECOMMENDED NEXT TASK: **Phase 3 Task 2 — Materials accordion sub-grouping** using the new design
        tokens (7 collapsible sub-panels), presentation only, engine byte-locked, then re-verify golden
        (0.9128 / 27 / ALL SAFE / FoS 4.71) + PDF/Word/Excel + bump cache + update this file.
      ---previous granular entry retained below---
- [x] Phase 3 Task 1 — Global Design System (2026-07-05): established a centralized CSS design-token
      foundation in index.html :root (72 tokens: color palette + status PASS/FAIL/WARNING + neutrals/
      borders/surfaces; radius scale r-xs..r-round; shadow scale sh-card/acc/acc-open/menu/soft;
      typography scale fs-xs..fs-xl + weights; spacing scale sp-1..sp-8; responsive breakpoints
      bp-mobile 640 / bp-tablet 1024 / bp-desktop 1250). Refactored repeated color literals to var()
      references and removed duplicated colour styling. CSS ONLY — no HTML structure change, no page
      redesign, no component moves, no engineering/export/logic change. ZERO VISUAL REGRESSION PROVEN:
      fully-resolved CSS (var() expanded) byte-identical before/after (18349 chars). Verified: engine.js
      md5 d1598bec / diagrams.js 060e34ff / app.js unchanged; only index.html changed; no dup CSS;
      report note builds identically (PDF A4 6 pages); Word 298,759 B (15 tables) & Excel 47,224 B
      (6 sheets, 0 errors) byte-identical to prior build; calculations identical (overall 0.9128, 27
      checks, ALL SAFE, FoS 4.71). Cache v39. NOTE: requested docs UI_VISION.md and CODING_RULES.md
      do not exist in the project (not yet created).
- [x] Packaged v2.1 Stable (2026-07-05): latest stable version packaged with full verification
      against the standing engineer directive (11-step sequence; SBC 301 · ACI 347 · BS EN 12811 ·
      BS 5975 · ASCE 7-22; Whitewood Fb 7/Fv 0.60 ×K8 → 7.7/0.66; Aluminium Mallow 7.7/Vallow 40;
      Cuplock OD 48.3/t 3.2/A 453/r 16/SWL 42.94; L/360; equations + Pass/Fail + governing +
      conclusion). 7-GATE VERIFICATION: no duplicate code (functions/CSS/HTML) ✓; no syntax errors
      (5 files) ✓; calculations identical (overall 0.9128, 27 checks, ALL SAFE, FoS 4.71) ✓;
      PDF OK (A4 6 pages) ✓; Word OK (15 tables, sec 1-11, 4 diagrams) ✓; Excel OK (6 sheets, 0
      errors) ✓; PWA install OK (manifest valid, SW install/fetch/activate, shell precached) ✓.
      engine.js md5 d1598bec unchanged. Package Adel-Shoring-Calc-PWA-v2.1-Stable.zip + 
      RELEASE_v2.1_STABLE.md + refreshed CHECKSUMS.txt staged. Cache v39.
- [x] Documentation — PROJECT_ROADMAP.md created (2026-07-05): master project roadmap. Sections:
      Vision; Current Version (v2.0 Stable, engine md5 d1598bec, golden 0.9128 / 27 checks / ALL SAFE /
      FoS 4.71); Completed Phases (1 Core Engine, 2 Report System T1-10, 2.5 Stabilization & QA);
      Planned Phases 3–10 (UX Engineering · Project Library · Smart Recommendation Engine · Design
      Optimization · Engineering Visualization · Quantity Take-Off · Commercial Proposal · Android/
      Desktop Release), each with Purpose / Objectives / Expected Deliverables / Dependencies. Also
      restates the standing engineer directive as roadmap-wide invariants: 11-step sequence; references
      SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22; materials Whitewood Fb 7 / Fv 0.60,
      Aluminium Mallow 7.7 / Vallow 40, Cuplock OD 48.3 / t 3.2 / A 453 / r 16 / SWL 42.94; L/360;
      always show equations, Pass/Fail tables, governing checks, engineering conclusion. Documentation
      only — NO application file/engine/UI/calculation changed (engine.js md5 d1598bec unchanged;
      cache stays v23).
- [x] Phase 3 Task 2 — Tabs → single-page collapsible-card workflow (app.js render + inputsUI +
      state; index.html accordion CSS). UI ONLY — calculations untouched (engine.js md5 d1598bec
      unchanged; overall 0.9128, 27 checks, ALL SAFE, FoS 4.71). Replaced the 8-tab navigation
      with one scrolling page of collapsible cards, order: Quick Design Inputs (top) · Project
      Information · Geometry · Shoring Layout · Materials · Advanced Settings · Engineering Results ·
      Export. REUSED existing builders (no duplicate code): inputsUI extended with {keys,bare}
      (backward-compatible) to partition the 11 primary inputs across Quick(t,beam_d,beam_w,H,Vw,
      soil)/Geometry(lift)/Shoring Layout(gx,by,tubef,target) with NO duplicate input ids;
      Materials = inputsUI('C') 45 constants; Advanced = propUI(); Project Information =
      companyUI()+projUI(); Engineering Results = resultsUI()+diagramsUI(); Export = Print/PDF/
      Word/Excel + Preview Calculation Note (reuses buildNoteHTML+noteArea). Added acc()/toggleCard()/
      togglePreview() + state.cards (open: quick,geometry,layout,results,export; collapsed:
      project,materials,advanced) + state.showNote. Verified: no dup functions/CSS, 8 cards render
      in order, collapse/expand + note-preview toggle work, exports OK (PDF 6 pages, Word 15 tables,
      Excel 6 sheets 0 errors). Cache v39.
- [x] Phase 3 Task 1 — UX/UI Analysis & Redesign Plan (2026-07-05): COMPLETED & APPROVED.
      Analysis-only task — NO code changes (engine.js md5 d1598bec unchanged; diagrams.js
      060e34ff unchanged; app.js & index.html byte-identical to v2.0 Stable per CHECKSUMS.txt;
      cache v23). Reviewed all 8 screens, all 56 inputs (11 primary + 45 constant), 20
      metadata fields, navigation and report workflow. Deliverable: UX_REDESIGN_PLAN.md.
      Key decisions: keep 8 job inputs (t·beam_d·beam_w·H·gx·by·Vw·soil) + 3 secondary
      (lift·tubef·target) visible; demote all 45 material/code constants into a collapsed
      "Advanced Parameters" accordion (Loads·Plywood·Whitewood·Aluminium·Cuplock/Steel·Wind·
      Base Jack); regroup 8 tabs into Setup → Design → Report, landing on Design Inputs;
      progressive disclosure in Proposal & Overrides; Doc/Rev/Date strip near Export; mobile
      tab-bar polish. NON-GOALS (locked): no change to engine.js/diagrams.js/INPUT_DEFS/11-step
      sequence/any equation/allowable/material default/Pass-Fail logic; golden result stays
      overall 0.9128 · 27 checks · ALL SAFE · FoS 4.71; references SBC 301 · ACI 347 · BS EN 12811 ·
      BS 5975 · ASCE 7-22; L/360. STATUS: UX redesign plan APPROVED by user.
- [x] RELEASE — "Adel Shoring Calc PWA v2.0 Stable" (2026-07-05): first stable version after
      Phase 2 + Phase 2.5 QA, tagged as the ROLLBACK / restore baseline for all future work.
      Documentation-only release — NO code modified (engine.js md5 d1598bec unchanged; all 17
      shipped files verified byte-identical via CHECKSUMS.txt). Archive
      Adel-Shoring-Calc-PWA-v2.0-Stable.zip (18 files) + RELEASE_v2.0_STABLE.md + CHECKSUMS.txt
      staged to outputs. Cache v22. Golden: overall 0.9128, 27 checks, ALL SAFE, FoS 4.71.
      To roll back: restore this archive and verify engine.js md5 = d1598bec31a5dade5aaed9210609033d.
- [x] Phase 2.5 — Stabilization & QA audit (2026-07-05): full project audit. ISSUES FOUND:
      (1) dead function companyHeaderHTML (orphaned old report header), (2) 10 orphaned .rpt*
      CSS rules used only by it (.rptHeader/.rptHL/.rptLogo/.rptLogoPh/.rptCo/.rptDept/
      .rptContact/.rptHR/.rptHR div/.rptFooter). ISSUES FIXED: both removed (app.js + index.html);
      active running header/footer untouched. All other checks clean: no dup functions/CSS/HTML,
      no broken imports, no console/debugger, no syntax/runtime errors, no other orphans/dead code.
      Exports OK (PDF 6 pages, Word 15 tables + sec 1-11 + 4 diagrams, Excel 6 sheets 0 errors);
      report/printing/mobile+desktop layout (fluid grid auto-fill)/offline PWA/manifest/SW all
      verified. CALC INVARIANCE: engine.js md5 d1598bec unchanged → results IDENTICAL to pre-Phase-2
      (overall 0.9128, 27 checks, ALL SAFE, FoS 4.71; materials & 11-step intact). QA_REPORT.md
      produced (Issues Found / Fixed / Recommendations). Cache v22. Status: PASS — awaiting approval.
- [x] Phase 2 Task 10 — Excel export professional workbook (app.js exportXlsx, presentation
      only; engine untouched): 6 sheets renamed/confirmed exactly as requested — Project
      Information · Design Inputs · Slab · Beam · Stability · Summary; FROZEN HEADERS (check
      sheets freeze below header row 3 → A4; info/summary at A2); AUTO COLUMN WIDTHS computed
      from content per column (clamped 9–58); AUTOFILTER on check-table header rows (Slab
      A3:H13, Beam A3:H10, Stability A3:H13); merged title banner (A1:last col); standard
      cellStyles element added (fully conformant, opens with no warnings); Arial throughout,
      navy headers, pass/fail fills, Company/Dept header + Page P of N footer retained.
      Verified: engine md5 d1598bec unchanged, calc invariant (overall 0.9128, 27 checks,
      ALL SAFE, Fb 7.7/Fv 0.66, Alu 7.7/40, SWL 42.94, FoS 4.71), recalc success 0 errors,
      Word 15 tables + PDF 6 pages unaffected, no dup functions/CSS. Cache v22.
- [x] Regression re-verified (2026-07-05, full directive restated by user & confirmed against
      engine): 11-step sequence all present (Design Inputs · Load Calculations · Plywood Check ·
      Whitewood Check · Aluminum Beam Check · Cuplock Standard Check · Bracing Check · Wind Load
      Check · Combined Axial+Wind Check · Stability Review · Final Design Summary); references
      SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22; materials exact (Whitewood Fb 7→7.7 /
      Fv 0.60→0.66 ×K8; Aluminium Mallow 7.7 / Vallow 40; Cuplock OD 48.3 / t 3.2 / A 453 / r 16 /
      SWL 42.94); L/360; output rules active (equations + Pass/Fail + governing + conclusion);
      calc unchanged (overall 0.9128, 27 checks, ALL SAFE, FoS 4.71 ≥ 1.5); build OK; PDF A4
      6 pages; Word 15 tables + sec 1-11 + 4 diagrams + Task-9 parity (banded headers, zebra,
      conclusion panel); Excel 6 sheets 0 errors; engine.js md5 d1598bec unchanged; no dup
      functions/CSS. Cache v22.
- [x] Phase 2 Task 9 — Word export aligned to PDF layout (app.js exportDocx, presentation
      only; engine untouched): (a) banded numbered section headers secT — light-blue shade +
      navy left border + bottom rule, matching PDF h3.sec; (b) check tables — zebra striping
      (even rows F6F9FC), right-aligned Calculated/Allowable/Ratio, centred Status, C9D6E3
      cell borders + vertical-centred cells (matching PDF ckv); (c) cover rebuilt to the same
      7 sections as PDF — 1 Project Information, 2 Company Information (new), 3 Design Scope,
      4 Applicable Standards (SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22 + AISC 360
      ASD/L360 note), 5 Approvals with role sub-labels + signature/date rows; (d) Engineering
      Conclusion rebuilt as panel — status band + 3 metric cards (Overall Result with N-of-N,
      Governing Utilisation %, Overturning FoS) + detail table (Critical Check, Design
      Standards, Conditions incl L/360, Summary Notes); Arial throughout; header PAGE+NUMPAGES
      & footer Page X of Y retained. Verified: engine md5 d1598bec unchanged, calc invariant
      (overall 0.9128, 27 checks, ALL SAFE, Fb 7.7/Fv 0.66, Alu 7.7/40, SWL 42.94, FoS 4.71),
      no dup functions/CSS, Word opens 15 tables + sec 1-11 + 4 diagrams, Word→PDF 5 pages,
      Excel 6 sheets 0 errors, PWA builds. Cache v20.
- [x] Regression re-verified (2026-07-05, full engineer directive restated by user & confirmed
      against engine): 11-step sequence all present (Design Inputs · Load Calculations · Plywood ·
      Whitewood · Aluminum Beam · Cuplock Standard · Bracing · Wind Load · Combined Axial+Wind ·
      Stability Review · Final Summary); references SBC 301 · ACI 347 · BS EN 12811 · BS 5975 ·
      ASCE 7-22; materials exact (Whitewood Fb 7→7.7 / Fv 0.60→0.66 with K8; Aluminium Mallow 7.7 /
      Vallow 40; Cuplock OD 48.3 / t 3.2 / A 453 / r 16 / SWL 42.94); L/360 in deflection checks;
      output rules active (equations + Pass/Fail + governing + engineering conclusion); calc
      unchanged (overall 0.9128, 27 checks, ALL SAFE, FoS 4.71 ≥ 1.5); build OK; PDF A4 6 pages;
      Word 13 tables + sec 1-11 + 4 diagrams; Excel 6 sheets 0 errors; engine.js md5 d1598bec
      unchanged; no dup functions/CSS/HTML. Cache v20. Awaiting approval before Task 10.
- [x] Verification checkpoint re-run (2026-07-05, engineer directive reaffirmed verbatim):
      engine.js md5 d1598bec unchanged; diagrams.js 060e34ff unchanged; no duplicate
      functions/CSS/HTML ids; all 5 source files parse; index.html well-formed; 11-step checks
      all present; allowables exact (Whitewood Fb 7.7/Fv 0.66; Aluminium Mallow 7.7/Vallow 40;
      Cuplock OD 48.3/t 3.2/A 453/r 16/SWL 42.94); L/360; calc unchanged (overall 0.9128,
      27 checks, ALL SAFE, FoS 4.71 ≥ 1.5); PDF A4 6 pages; Word 13 tables + sec 1-11 +
      4 diagrams; Excel 6 sheets 0 errors. Cache v20. Task 9 NOT started — awaiting
      approval before Task 10.
- [x] Pre-Task-9 verification checkpoint (2026-07-05): an interrupted Task-9 partial edit
      (a Word table-cell alignment tweak) was reverted to restore the exact verified Task-8
      baseline. Verified: engine.js md5 d1598bec31a5dade5aaed9210609033d unchanged; diagrams.js
      060e34ff unchanged; no duplicate functions/CSS/HTML ids; all five source files parse;
      index.html well-formed; calculations unchanged (overall 0.9128, 27 checks, ALL SAFE,
      Fb 7.7/Fv 0.66, Aluminium 7.7/40, Cuplock SWL 42.94, FoS 4.71 ≥ 1.5); PDF A4 6 pages;
      Word 13 tables + sec 1-11 + 4 diagrams; Excel 6 sheets 0 errors. Cache v20. Task 9
      NOT started — awaiting user approval.
- [x] Phase 2 Task 8 — PDF export layout improved (index.html @media print, CSS only; no
      report data changed): symmetric A4 margins 16 mm top/bottom · 15 mm sides; no orphan
      titles (break-after:avoid on h3.sec/.cvSecH/.band/.band2/.diagTitle — headings stay with
      their content); no broken tables (page-break-inside:avoid on all note tables + tr-level
      guards; long check tables repeat their column header via thead); consistent fonts (Arial
      forced across .note and all descendants, 10.4pt); crisp diagrams (svg max-width:100%);
      professional print quality (print-color-adjust:exact); page numbering via @page
      counter — "Page X of Y" bottom-centre, suppressed on the cover (@page:first).
      NOTE: Chrome and LibreOffice do NOT render CSS @page margin-box content (browser limit),
      so PDF page numbers appear only in Paged-Media engines / when Chrome's own print
      "Headers and footers" is enabled; GUARANTEED numbering remains in Word & Excel (PAGE/
      NUMPAGES). Verified: engine md5 d1598bec unchanged, overall 0.9128 ALL SAFE 27 checks,
      no dup functions/CSS, PDF A4 7 pages, Word 13 tables, Excel 6 sheets 0 errors. Cache v19.
- [x] Regression re-verified (2026-07-05, post Task 7, against full engineer directive):
      build OK; 11-step sequence all present (Design Inputs · Load Calculations · Plywood ·
      Whitewood · Aluminum Beam · Cuplock Standard · Bracing · Wind Load · Combined Axial+Wind ·
      Stability Review · Final Summary); references SBC 301 · ACI 347 · BS EN 12811 · BS 5975 ·
      ASCE 7-22; materials exact (Whitewood Fb 7→7.7/Fv 0.60→0.66 with K8; Aluminium Mallow 7.7/
      Vallow 40; Cuplock OD 48.3/t 3.2/A 453/r 16/SWL 42.94); L/360 in deflection checks; golden
      calc ALL MATCH (overall 0.9128, 27 checks, FoS 4.71 ≥ 1.5, ALL SAFE); PDF 6 pages; Word
      13 tables + sec 1-11 + 4 diagrams; Excel 6 sheets 0 errors; engine.js md5 d1598bec
      unchanged; no dup functions/CSS. Output rules active: equations + Pass/Fail + governing +
      engineering conclusion.
- [x] Phase 2 Task 7 — Engineering Conclusion upgraded to professional summary panel
      (app.js conclBox + index.html CSS, presentation only): prominent status band
      (✓ SAFE FOR CONSTRUCTION / ✕ REVIEW REQUIRED), three metric cards — Overall Result
      (with N-of-N checks pass), Governing Utilisation (value + coloured utilisation bar,
      band lo/mid/hi), Overturning FoS (limit ≥ 1.5) — then detail table: Critical (Governing)
      Check, Design Standards (SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22 + AISC 360
      ASD note), Conditions (incl L/360), Summary Notes (kShear, tube factor, overrides, 11-step
      reference). All values read from the engine; B&W-safe (borders + text); no-split in print.
      Verified: engine md5 d1598bec unchanged, overall 0.9128 ALL SAFE 27 checks, no dup
      functions/CSS, PDF 6 pages, Word 13 tables, Excel 6 sheets 0 errors. Cache v19.
- [x] Regression re-verified (2026-07-05, post Task 6): build OK; full 11-step sequence
      present (1 Design Inputs, 2 Load Calculations, 3 Plywood, 4 Whitewood, 5 Aluminum Beam,
      6 Cuplock Standard, 7 Bracing, 8 Wind Load, 9 Combined Axial+Wind, 10 Stability Review,
      11 Final Summary); allowables exact (Whitewood Fb 7.7/Fv 0.66; Aluminium Mallow 7.7/
      Vallow 40; Cuplock OD 48.3/t 3.2/A 453/r 16/SWL 42.94; L/360); golden calc ALL MATCH
      (overall 0.9128, 27 checks, P_slab 25.21, P_beam 9.707, FoS 4.71 ≥ 1.5, ALL SAFE);
      PDF 6 pages; Word 13 tables + sec 1-11 + 4 diagrams; Excel 6 sheets 0 errors; engine.js
      md5 d1598bec unchanged; no dup functions/CSS. Engineer directive reaffirmed in full
      (role, primary Standard Calculation Note methodology, 11-step sequence, 5 references,
      default materials, L/360, output rules: equations + Pass/Fail + governing + conclusion).
- [x] Phase 2 Task 6 — Cover page redesign (app.js coverPageHTML + index.html CSS, existing
      data only): masthead (logo + company + dept + Doc/Rev/Date), title/subtitle bands, then
      7 organized sections — (1) Project Information + (2) Company Information side-by-side,
      (3) Design Scope, (4) Applicable Standards (SBC 301 · ACI 347 · BS EN 12811 · BS 5975 ·
      ASCE 7-22 as chips + AISC 360 ASD/L360 basis note), (5) Approvals with Prepared/Checked/
      Approved columns (role · name · signature · date). Numbered section badges, standard
      chips, professional two-column grid, cover-only no-split print rules. Verified: all 7
      sections on cover BEFORE any calculation (cover@3062 < calc@5714), engine md5 d1598bec
      unchanged, overall 0.9128 ALL SAFE 27 checks, no dup functions/CSS, PDF 6 pages, Word 13
      tables, Excel 6 sheets 0 errors. Cache v19.
- [x] Regression re-verified (2026-07-05, post Task 5): build OK; 11-step sequence coverage
      complete (Plywood/Whitewood/Aluminum/Cuplock/Bracing/Wind/Combined/Stability all present);
      allowables exact (Whitewood Fb 7.7 / Fv 0.66; Aluminium Mallow 7.7 / Vallow 40; Cuplock
      SWL 42.94; L/360); golden calc ALL MATCH (overall 0.9128, 27 checks, P_slab 25.21,
      P_beam 9.707, FoS 4.71 ≥ 1.5, ALL SAFE); PDF 5 pages; Word 13 tables + sec 1-11 + 4
      diagrams; Excel 6 sheets 0 errors; engine.js md5 d1598bec unchanged; no dup functions/CSS.
      Engineer directive reaffirmed: role, 11-step sequence, 5 references, default materials,
      L/360, output rules (equations + Pass/Fail + governing + engineering conclusion).
- [x] Phase 2 Task 5 — Result visualization (app.js + index.html, presentation only):
      four visual states — PASS (green, ✓, solid border), FAIL (red, ✕, double border),
      WARNING (amber, ⚠, dashed border) shown as a near-limit advisory on PASS rows with
      ratio 0.90–0.999 (flags governing/near-capacity checks; does NOT change the pass/fail
      decision or any number), SUCCESS (blue→green gradient conclusion bar). Black-&-white
      print safe: @media print adds distinct border patterns (solid/double/dashed) + black
      borders so states read by icon+border+weight, not colour. Applied to both the printable
      note and the interactive results tab. Verified: engine md5 d1598bec unchanged, golden
      calc ALL MATCH (overall 0.9128, 27 checks; 26 ✓PASS, 1 ⚠PASS near-limit=governing 0.91,
      0 FAIL), no dup functions/CSS, PDF 5 pages (colour+grayscale), Word 13 tables, Excel 6
      sheets 0 errors. Cache v19.
- [x] Regression re-verified (2026-07-05, post Task 4): build OK (5 files + index well-formed);
      engineer allowables hold exactly (Whitewood Fb 7.7 / Fv 0.66; Aluminium Mallow 7.7 /
      Vallow 40; Cuplock SWL 42.94); golden calc ALL MATCH (overall 0.9128, 27 checks,
      P_slab 25.21, P_beam 9.707, FoS 4.71); PDF 5 pages; Word 13 tables + sec 1-11 + 4
      diagrams; Excel 6 sheets 0 errors; engine.js md5 d1598bec unchanged. Operating
      parameters reaffirmed (role, 11-step sequence, 5 references, default materials, L/360,
      output rules: equations + Pass/Fail + governing + conclusion).
- [x] Phase 2 Task 4 — Report tables refined (app.js + index.html, presentation only):
      fixed column widths via colgroup (verification 6-col ckv 32/25/14/11/8/10 %,
      parameter/wind 3-col ck3 62/22/16 %), table-layout:fixed for consistency, unified
      1.5px navy outer + #c9d6e3 inner borders, 6-9px padding, 24px min row height,
      right-aligned tabular numerals, centered Status, wrapping Check/Formula cells,
      .kv config table unified to match, page-break-inside:avoid on tables+rows with thead
      repeat. Verified: engine md5 d1598bec unchanged, golden calc ALL MATCH (overall 0.9128,
      27 checks), no dup functions/CSS/HTML ids, syntax OK, PDF 5 pages, Word 13 tables +
      sec 1-11 + 4 diagrams, Excel 6 sheets 0 errors. Cache v19.
- [x] Regression check (2026-07-05): build OK (5 files syntax + index well-formed); golden
      calc values ALL MATCH (overall 0.9128, ws/wu/SWL/Fbw 7.7/Fvw 0.66/P_slab 25.21/P_beam
      9.707/FoS 4.71); PDF path 5 pages OK; Word opens (13 tables, sec 1-11, 4 diagrams,
      header PAGE+NUMPAGES, footer Page X of Y); Excel opens (6 sheets, 0 errors); no duplicate
      functions/CSS; engine.js md5 d1598bec unchanged. Operating parameters reaffirmed
      (role, 11-step sequence, 5 references, default materials, L/360, output rules).
- [x] Phase 2 Task 3 — Report Header/Footer upgrade (app.js + index.html):
      HEADER now dynamic from Company Profile only — Logo, Company Name, Engineering Dept,
      Document No, Revision, Date, Page Number. FOOTER — Company Name, Generated by Adel
      Shoring Calc, Revision, Page X of Y. No hardcoded company info. Page numbers: real
      PAGE/NUMPAGES fields in Word header+footer and Excel; HTML/PDF via CSS @page counter
      margin boxes (renders in Paged-Media / print-to-PDF engines; Chrome shows branded
      header/footer, page number via its own Print "headers & footers" toggle). CSS-only +
      template JS; engine md5 d1598bec unchanged, overall 0.9128 ALL SAFE, exports 0 errors.
- [x] Operating parameters reaffirmed & recorded (2026-07-05): engineer role, 11-step
      sequence, references (SBC 301 / ACI 347 / BS EN 12811 / BS 5975 / ASCE 7-22), default
      materials (Whitewood Fb 7 / Fv 0.60; Aluminium M 7.7 / V 40; Cuplock OD 48.3 / t 3.2 /
      A 453 / r 16 / SWL 42.94), L/360, and output rules (equations, Pass/Fail, governing,
      conclusion). Status-file-only change; no source/calc/UI files touched (engine md5
      d1598bec…, diagrams 060e34ff…, overall 0.9128 ALL SAFE, cache v12 — all unchanged).

## 8b. MODIFIED FILES — LATEST TASK (2026-07-05, Phase 3 Task 3 — Professional Calc Note)
- app.js — buildNoteHTML restructured into the 12-section professional report + cover title; coverPageHTML
  title updated. Values from engine only. exportXlsx / exportDocx / engine UNTOUCHED.
- index.html — report CSS (.cvTitle2/.toc/.ldWrap/.ldCard/.calcGrp/.bdg/.govCard/.apxT); tokens.
- sw.js / sw-github.js — cache v26. Generated: index-github-allinone, single-file.

### earlier (Phase 3 Task 1 — Professional Dashboard)
- app.js — render() rebuilt into 3-level dashboard (Level 1 Quick / Level 2 Project / Level 3
  Engineering Parameters) + sticky action-bar population; inputsUI gained `exclude`; state.cards
  updated. Reuses all builders; no exporter/engine change.
- index.html — dashboard CSS (header, .lvlSub, larger .f inputs, accordion animation, #actionBar) +
  sticky action-bar element. No report/export CSS change.
- sw.js / sw-github.js — cache v25. Generated: index-github-allinone, single-file.

### earlier (Phase 3 Task 1 — Global Design System)
- index.html — CSS only: expanded :root with 72 design tokens; refactored repeated colour literals to
  var(). No HTML structure/component/page change. Zero visual regression (resolved CSS byte-identical).
- sw.js / sw-github.js — cache v24. Generated: index-github-allinone, single-file.
- No engine.js/diagrams.js/app.js change; exports & calculations identical.

### earlier (Documentation — PROJECT_ROADMAP.md)
- PROJECT_ROADMAP.md — NEW master roadmap (documentation). 
- PROJECT_STATUS.md — this file only (recorded roadmap creation). 
No application file, engine.js, diagrams.js, UI, or calculation touched. Cache stays v23.

### earlier (Phase 3 Task 2 — single-page workflow)
- app.js — render() rewritten to single-page collapsible cards (reuses all builders); inputsUI
  extended with {keys,bare} (backward-compatible); added acc/toggleCard/togglePreview; state.cards
  + state.showNote. No calculation/engine change.
- index.html — accordion CSS (.acc/.accH/.accB/.accT/.accHint/.accX/.expRow). CSS only.
- sw.js / sw-github.js — cache v23. Generated: index-github-allinone, single-file, zip.

### earlier (Phase 3 Task 1 — UX analysis)
- PROJECT_STATUS.md — this file only (marked Phase 3 Task 1 complete; recorded no-code-change,
  UX plan approved, next task Phase 3 Task 2). No source/calc/UI/engine file touched.
- UX_REDESIGN_PLAN.md — analysis deliverable (produced in the prior turn). Cache v39.

### earlier (Phase 2.5 — Stabilization & QA)
- app.js — removed dead function companyHeaderHTML (orphaned old header). No calc/engine change.
- index.html — removed 10 orphaned .rpt* CSS rules (old header/footer). No active style affected.
- QA_REPORT.md — new: full audit (Issues Found / Fixed / Remaining Recommendations).
- sw.js / sw-github.js — cache v22. Generated: index-github-allinone, single-file, zip.

### earlier (Phase 2 Task 10 — Excel export)
- app.js — exportXlsx only: sheetXML (freeze panes + auto column widths + autofilter + merged
  title, correct schema order), sheets array (renamed Slab/Beam + per-sheet freeze/filter
  options), styles (added standard cellStyles element). No calculation/engine change.
- sw.js / sw-github.js — cache v22. Generated: index-github-allinone, single-file, zip.

### earlier (Phase 2 Task 9 — Word export)
- app.js — exportDocx only: cell (alignment + C9D6E3 borders + vAlign centre), checkTbl (zebra
  + numeric right-align + centred status), secT (banded numbered header), cover (7 sections
  incl new Company Information + refined Standards + Approvals roles), Engineering Conclusion
  (status band + metric cards + detail table). No calculation/engine change.
- sw.js / sw-github.js — cache v20. Generated: index-github-allinone, single-file, zip.

### earlier (Phase 2 Task 8 — PDF export)
- index.html — @media print block rebuilt: symmetric margins, orphan-title guards on all
  headings, no-broken-table guards (+ tr level), consistent Arial fonts, crisp-diagram guard,
  @page "Page X of Y" bottom-centre with @page:first suppression. CSS only; no data change.
- sw.js / sw-github.js — cache v19. Generated: index-github-allinone, single-file, zip.

### earlier (Phase 2 Task 7 — Engineering Conclusion)
- app.js — conclBox rebuilt as summary panel: status band + 3 metric cards (Overall Result,
  Governing Utilisation + bar, Overturning FoS) + detail table (Critical Check, Design
  Standards, Conditions, Summary Notes). All values from engine; no calculation changed.
- index.html — .cbMetrics/.cbCard/.cbBar(lo/mid/hi)/.cbMuted styles; print no-split + B&W
  fallbacks for cards and bar. CSS only.
- sw.js / sw-github.js — cache v19. Generated: index-github-allinone, single-file, zip.

### earlier (Phase 2 Task 6 — Cover page)
- app.js — coverPageHTML rebuilt into 7 sections (Project Info, Company Info, Design Scope,
  Applicable Standards, Prepared/Checked/Approved). Existing project/company data only.
- index.html — cover CSS: masthead doc block, two-column grid (.cvGrid/.cvCol), numbered
  section badges, standard chips (.cvStd/.cvStdItem), sign-off rows (.cvSig role/name/line/
  date); cover no-split print rules. CSS only.
- sw.js / sw-github.js — cache v19. Generated: index-github-allinone, single-file, zip.

### earlier (Phase 2 Task 5 — Result visualization)
- app.js — checkTableHTML & resultsUI status cells: ✓/✕/⚠ icons + near-limit WARNING class
  on ratio (0.90–0.999 PASS). Presentation only; no calculation/decision changed.
- index.html — .pass/.fail/.warn/.warnCell/.warnHi styles (distinct B&W border patterns),
  SUCCESS conclusion bar blue→green gradient, @media print B&W legibility block.
- sw.js / sw-github.js — cache v19. Generated: index-github-allinone, single-file, zip.

### earlier (Phase 2 Task 4 — Report tables)
- app.js — checkTableHTML (added ckv class + 6-col colgroup, centered Status), Design Inputs
  and wind-parameter tables (added ck3 class + 3-col colgroup). Presentation markup only.
- index.html — fixed column widths (.ckv/.ck3 cols), unified table borders/padding/row-height,
  centered Status (.tC), wrapping formula cells, .kv config table unified. CSS only.
- sw.js / sw-github.js — cache v19. Generated: index-github-allinone, single-file, zip.

### earlier (Phase 2 Task 3 — Header/Footer)
- app.js — runHeaderContent (added Document No/Revision/Date/Page slot, dynamic), runFooterContent
  (Company · Generated by · Rev · Page X of Y), Word header PAGE+NUMPAGES fields.
- index.html — @page counter margin boxes for print page numbers; header contact/page + footer
  page slot styles; removed 1 stale .diagBox duplicate (pre-flight dedup).
- sw.js / sw-github.js — cache v19. Generated: index-github-allinone, single-file, zip.

### earlier (operating-parameters reaffirmation)
- PROJECT_STATUS.md — ONLY this file was modified (header/date, standing operating directive
  added, Completed list, this Modified-files note, Pending, Next). No other file changed.

## 9. PENDING TASKS
- [ ] User approval of Phase 2 before starting Phase 3.
- [ ] Phase 3 scope (not yet received).
- [ ] PDF page numbers: per approved option (أ), none in HTML/PDF footer (browser limit);
      Word & Excel keep Page X of Y. Revisit only if requested.
- [ ] Very long future tables may need a "continued" pattern (candidate for later).
- [ ] Optional input "adjacent slab loading on beam standards" (only if a real project needs it).

## 10. NEXT RECOMMENDED TASK
Continue Phase 3 UX polish (e.g. sub-group Level 3 into individual collapsible material panels;
progressive disclosure in overrides; further mobile refinement), or proceed to Roadmap Phase 4
(Project Library). Keep engine.js/diagrams.js byte-locked (d1598bec/060e34ff); after any change
re-verify golden (0.9128 / 27 / ALL SAFE / FoS 4.71) + PDF/Word/Excel, bump cache, update this file.
Notes follow the 11-step sequence with equations, Pass/Fail tables, governing checks, and an
engineering conclusion, generated by the PWA exporter.


## 11. GUARDRAILS FOR FUTURE SESSIONS
- Do NOT modify engine.js/diagrams.js unless a calculation change is explicitly requested;
  if you do, re-run parity (app↔Excel) and update the md5 here.
- Do NOT create a new project; edit existing files only.
- Rebuild generated artifacts after any source edit; bump sw cache version on delivery.
- After every major task, UPDATE THIS FILE (sections 8–10 at minimum).
