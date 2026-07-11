ADEL-SHORING CALC — PHASE 1 REPORT
Project Architecture & Branding Refactor (White-Label)
======================================================

SCOPE RULE HONOURED: No calculation, equation, result, or analysis logic was changed.
Verified: engine.js and diagrams.js are byte-for-byte identical (md5 unchanged);
independent 35/35 equation audit still exact; governing 0.8693 unchanged.

FILES MODIFIED
- app.js
  * Split data model into COMPANY_FIELDS (global) + PROJECT_FIELDS (per document).
  * New persistent company profile stored under its own key `asc:company`
    (survives app restarts and is shared across all projects).
  * Session/project stored separately under `asc:auto`; saved projects under `asc:projects`
    NO LONGER embed company/logo (company is global).
  * New "Company Profile" tab (logo + 11 fields) and a cleaned "Project Info" tab (9 fields).
  * Report builder (on-screen note, DOCX, XLSX) now auto-merges Company Profile + Project
    + Results, with a professional header (logo, company, department, contact | Doc/Rev/Date)
    and a company-based footer.
  * Removed ALL hardcoded company/brand fallbacks from reports
    (previously 'Adel-Shoring Calc' was used as a company fallback). Reports are now neutral.
  * Logo placeholder: when no logo is uploaded, a clean placeholder is shown
    (company initials in the report, dashed "LOGO" box in the profile) — never a broken image.
  * Signatures pull Default Engineer / Checker / Approver from Company Profile.
- index.html
  * Added Company Profile styles + report header/footer + logo-placeholder styles.
  * App top-bar logo now hides gracefully when no company logo is set.

FILES ADDED
- (none new required) All refactor lives in the existing app.js / index.html to avoid
  restructuring; single-file and GitHub builds regenerated.
- PHASE1_REPORT.md (this file).

WHY EACH CHANGE
- White-label requirement: any company can set its identity once; every report re-brands
  automatically. No fixed names remain in the code paths that generate reports.
- Separation of concerns: Company Profile is global/persistent; Project Info is per-document.
  This is the foundation the next phases (Project Library, Templates, Export Center,
  Import/Export, Settings) can build on without another restructure.

STORAGE KEYS (namespaced for future phases)
- asc:company   -> Company Profile (global)
- asc:auto      -> current working session (project + inputs + overrides)
- asc:projects  -> saved projects library

NOTES BEFORE PHASE 2
- Company logo and profile persist on the device/browser; moving to a new device needs
  re-entry (a future Import/Export Project / Settings phase can add profile export).
- The tool's own product name still appears in a code comment and the app <title> only;
  it never appears inside generated reports (those are fully white-label).
- Calculations remain locked to the verified engine; Phase 2 should keep the same rule.
