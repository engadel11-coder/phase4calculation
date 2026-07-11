# Adel Shoring Calc PWA — UI GUIDELINES
**Design authority for all future UI work.**
**Owner:** Manar Al-Eskan Senior Formwork Design Engineer · **Created:** 2026-07-05 · **Baseline:** v2.0 Stable (cache v23)

> This document defines the visual identity of the application. All values below are the **actual tokens
> in production code** (index.html `<style>`), so new UI must match them exactly rather than inventing
> new styles. It governs presentation only — it never overrides the locked calculation engine
> (engine.js md5 d1598bec…), the 11-step sequence, the references (SBC 301 · ACI 347 · BS EN 12811 ·
> BS 5975 · ASCE 7-22), the material properties (Whitewood Fb 7 / Fv 0.60; Aluminium Mallow 7.7 /
> Vallow 40; Cuplock OD 48.3 / t 3.2 / A 453 / r 16 / SWL 42.94), or L/360.

---

## 0. Design tokens (single source of truth)

**Color palette** (CSS variables in `:root`):

| Token | Value | Role |
|-------|-------|------|
| `--navy` | `#1F4E78` | Primary brand; headings, section badges, table headers, accordion accents |
| `--blue` | `#2E75B6` | Secondary; subtitles, primary buttons, links |
| `--light` | `#DDEBF7` | Tints; key-cell fills, chips, soft backgrounds |
| `--amber` | `#FFF2CC` | WARNING fill |
| `--green` | `#C6EFCE` | PASS fill |
| `--greenT` | `#006100` | PASS text |
| `--red` | `#FFC7CE` | FAIL fill |
| `--redT` | `#9C0006` | FAIL text |
| `--grey` | `#6b7280` | Muted labels, hints, units |
| app background | `#f3f6fa` | Page canvas |
| surface | `#ffffff` | Cards / accordions |
| hairline | `#e3e9f1` / `#eef2f7` | Borders / dividers |
| table inner border | `#c9d6e3` | Report/engineering table cell borders |

**Accent status hues** (borders/icons, print-safe): PASS `#16a34a`, FAIL `#dc2626`, WARNING `#d97706`.

---

## 1. Typography
- **UI font stack:** `'Segoe UI', Arial, sans-serif`. **Report/print font:** `Arial, 'Segoe UI', sans-serif` (forced Arial in print for consistency).
- **Base UI size:** 14px, color `#111`, on `#f3f6fa`.
- **Scale (UI):** accordion title 15px/800; card `h2` ≈16px/800 navy; field label 11.5px/600 grey; unit hint 10.5px grey; button 12.5–13px/600; message 13px.
- **Scale (report):** body 12px (screen) / 10.4pt (print), line-height 1.45–1.5; `h3` section 14px/800 navy; tables 11px; conclusion band 16px.
- **Weights:** 800 = section/heading emphasis (navy); 600 = labels/buttons; 400 = body.
- **Numerals:** tabular alignment (`font-variant-numeric:tabular-nums`) for all engineering/result numbers; right-aligned.

## 2. Spacing
- **Base rhythm:** multiples of ~4px. Card padding `14px 16px`; accordion header `13px 16px`, body `12px 14px`.
- **Vertical gaps:** cards/accordions `margin-bottom:12–14px`; field label→control 3px; message `margin 8px 0`.
- **Container:** `main{padding:14px; max-width:1250px; margin:0 auto}` (print resets to full width).
- **Radii:** cards 10px, accordions 12px, buttons 6px, chips/pills 20px, status/logo placeholders 8px.
- **Elevation:** card `0 1px 4px rgba(0,0,0,.08)`; accordion `0 1px 4px rgba(0,0,0,.07)`, raised when open `0 2px 10px rgba(31,78,120,.10)`.

## 3. Card Design
- Surface `#fff`, radius 10–12px, soft shadow, `margin-bottom` per rhythm.
- Card heading: `h2` 800 navy. Inside an accordion, nested `.card` loses its shadow and gets a `#eef2f7` hairline border (flattened) — never double-elevate.
- One concern per card; group related inputs; keep dense engineering content scannable.

## 4. Engineering Tables
- **Check/verification tables (`table.ck`):** full width, `border-collapse`, 1.5px `--navy` outer border, `#c9d6e3` inner borders, font 11px.
- **Header row:** `--navy` fill, white, 800, left-aligned text columns / right-aligned numeric headers.
- **Body:** zebra striping (even rows `#F6F9FC`), 24px min row height, vertical-centered, 6–9px padding, hover `#EEF5FB` (screen).
- **Columns:** fixed widths via `<colgroup>` (verification 6-col `ckv`; parameter/wind 3-col `ck3`); numeric cells right-aligned tabular, Status centered.
- **Every results table must be a Pass/Fail table**: Check · Formula · Calculated · Allowable · Ratio · Status — with the equation shown and the governing row identifiable.
- Key/value config tables (`.kv`): first column `--light` fill, 800 navy label.

## 5. Input Fields
- Grid layout `.grid` (responsive `auto-fill, minmax(230px,1fr)`), one field per `.f` cell.
- **Label:** block, 11.5px/600 `--grey`, 3px below.
- **Control:** text inputs use `inputmode="decimal"`; selects for enumerations (ledger spacings, tube 1.0/0.8, kShear 1.0/1.5). Invalid values get the `err` state (red border) but never block typing (focus/caret preserved on re-render).
- **Unit hint (`.u`):** 10.5px `--grey`, shows unit + allowed `[min – max]` range.
- Never silently coerce engineering values; show the range and flag out-of-range.

## 6. Buttons
- **Primary (`.btn`):** `--blue` fill, white, radius 6px, `7px 11px`, 12.5px/600.
- **Warning (`.btn.warn`):** `#b45309` fill (destructive/reset).
- **Ghost (`.btn.ghost`):** translucent, for secondary actions on colored surfaces (e.g. "← Back to workflow").
- **Toolbar buttons:** borderless, 13px/600 grey, generous tap area.
- **Dropdown items:** full-width, left-aligned, 14px/600, `#eef2f7` top divider.
- Group export actions in a wrapping `.expRow` (flex, 8px gap).

## 7. Icons
- Lightweight glyphs/emoji only (no icon-font dependency): 📄 note/PDF · 📝 Word · 📊 Excel · 🖨 Print · ⚠️/⚠ warning · ⛔ error · ✓ pass · ✕ fail · ▾ open · ▸ collapsed.
- Status icons are **text glyphs** so they always render in print and B&W. Icons accompany, never replace, the text label.

## 8. Status Colors
Four states, each carrying meaning through **fill + text + border pattern + icon** (never color alone):

| State | Fill | Text | Border pattern | Icon |
|-------|------|------|----------------|------|
| **PASS** | `--green` #C6EFCE | `--greenT` #006100 | solid left `#16a34a` | ✓ |
| **FAIL** | `--red` #FFC7CE | `--redT` #9C0006 | double left `#dc2626` | ✕ |
| **WARNING** (near-limit advisory) | `--amber` #FFF2CC | `#8a6d00` | dashed left `#d97706` | ⚠ |
| **SUCCESS** (conclusion) | blue→green gradient | #fff | 2px solid (print) | ✓ |

- WARNING is a **visual advisory** on PASS rows with ratio 0.90–0.999 (flags governing/near-capacity checks). It never changes the Pass/Fail decision or any number.
- **Print/B&W:** `@media print` forces black borders with the same solid/double/dashed patterns so states remain distinguishable without color.

## 9. Responsive Rules (general)
- **Mobile-first, fluid.** Layout adapts via CSS Grid `auto-fill/minmax`, not fixed pixel widths.
- Viewport: `width=device-width, initial-scale=1`.
- `main` caps at `max-width:1250px` and centers; below that it fills the screen.
- Touch targets ≥ ~40px height on interactive rows/buttons.
- Never introduce horizontal scrolling for the workflow; long tables scroll within their own container.

## 10. Desktop Rules (≥ ~1024px)
- Multi-column input grid (auto-fill fits 3–5 fields per row within the 1250px container).
- Accordions may stay expanded for power users; results table shows all columns without scroll.
- Hover affordances (row hover `#EEF5FB`) are desktop-only niceties.

## 11. Tablet Rules (~640–1024px)
- Input grid collapses to 2–3 columns automatically (minmax 230px).
- Accordion headers remain single-line with hint text wrapping to a second line if needed.
- Keep the export action row on one line where width allows; otherwise wrap via `.expRow`.

## 12. Mobile Rules (< ~640px)
- Input grid becomes a single column.
- Collapsed accordions by default for Materials, Advanced Settings, and Project Information to keep the first screen short.
- Larger tap targets; sticky/grouped navigation preferred; avoid dense hover-only interactions.
- Report note remains A4-formatted (fixed) and is reached via the Export card's "Preview Calculation Note".

## 13. Accordion Rules
- Structure: `.acc` → `.accH` (clickable header: `.accT` title + optional `.accHint` + `.accX` chevron) → `.accB` (body).
- Header: light gradient `#EAF2FA→#F7FAFD`, 5px `--navy` left accent, 800 navy title, `user-select:none`.
- **Open state** shows `▾` and a header bottom hairline; **collapsed** shows `▸` and `display:none` body.
- Open/closed state persists in `state.cards` across re-renders (never reset on keystroke).
- One accordion = one workflow concern. Default open: Quick Design Inputs, Geometry, Shoring Layout, Engineering Results, Export. Default collapsed: Project Information, Materials, Advanced Settings.
- `.accHint` (11px grey) states intent, e.g. Materials → "matches Standard Calculation Note — edit only if specifications change".

## 14. Quick Design Rules
- **Quick Design Inputs is always the top card and open by default.** It holds only the job-defining inputs changed on every design: slab thickness `t`, beam depth `beam_d`, beam soffit width `beam_w`, support height `H`, wind speed `Vw`, soil bearing `soil`.
- No material/code constants here — those live in the collapsed **Materials** accordion.
- Each primary input is rendered **once** across Quick / Geometry / Shoring Layout (no duplicate field ids).
- Editing a Quick input recomputes immediately and updates Engineering Results without losing focus/caret.

## 15. Engineering Dashboard Rules
- **Engineering Results** card presents the full 27-check Pass/Fail table plus load diagrams, always reflecting the current inputs.
- Surface the **governing utilisation** and overall status prominently (e.g. the near-limit WARNING marker on the governing row).
- Diagrams: crisp SVG, `max-width:100%`, titled boxes; four standard diagrams (plywood, whitewood, aluminium, Cuplock).
- The dashboard is read-only output — it visualises engine results; it never edits or re-derives them.
- Include, or link to, the governing-check identification and the L/360 deflection basis.

## 16. Professional Report Consistency
- The printable **Calculation Note** is the formal deliverable and must stay consistent across screen, PDF, Word, and Excel.
- **Fonts:** Arial throughout the note (10.4pt print), tabular numerals, uniform decimals via `num()` (≥1000→0dp, ≥1→2dp, <1→3dp).
- **Structure (fixed):** cover (7 sections) → 11 numbered sections following the exact sequence → engineering-conclusion summary panel → signatures. Every section shows equations and a Pass/Fail table; the governing check and an engineering conclusion are always present.
- **Header/footer:** dynamic from Company Profile (logo, company, department, Document No, Revision, Date); footer "Company · Generated by Adel Shoring Calc · Rev · Page X of Y". Word/Excel use real PAGE/NUMPAGES fields.
- **Section headers:** numbered navy badges / banded shaded headers (parity between PDF and Word).
- **Tables:** navy header, zebra rows, `#c9d6e3` borders, right-aligned numerics, centered status, colgroup-fixed widths — identical logic in HTML, Word, and Excel.
- **Print:** A4, symmetric margins (16mm top/bottom · 15mm sides), no broken tables, no orphan titles, page numbers via Word/Excel (browser PDF page numbering is engine-limited and documented).
- **Standards & materials** shown on the report must always read: SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22; Whitewood Fb 7 / Fv 0.60; Aluminium 7.7 / 40; Cuplock SWL 42.94; L/360.

---

## 17. Governance
- This is the **design authority**: any new UI (Phases 3–10 of PROJECT_ROADMAP.md) must conform to these tokens and rules, or this document is updated first with justification.
- UI changes never alter engine.js / diagrams.js / INPUT_DEFS / the 11-step sequence / any equation or allowable. After any UI change: re-verify engine md5, re-check the golden result (0.9128 · 27 checks · ALL SAFE · FoS 4.71), re-test PDF/Word/Excel, bump the SW cache, and update PROJECT_STATUS.md.
- Colors, spacing, and component styles here mirror production `index.html`; if code and this document ever diverge, reconcile them deliberately (update whichever is wrong) rather than letting styles drift.
