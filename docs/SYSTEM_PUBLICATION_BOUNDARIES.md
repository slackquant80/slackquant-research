# SlackQuant System Publication Boundaries

Status: **CANONICAL**  
Date: **2026-12-01**

SlackQuant is the presentation/deployment repository. Strategy and system projects own their calculations and governed public artifacts; they do not own shared SlackQuant source.

## Routine publication pattern

`source-owned calculation -> qualified public artifact -> bounded intake and existing release coordinator -> canonical CI -> Pages deployment -> actual hosted verification`

The coordinator stages from the current platform source and the existing `npm run validate:release` gate is mandatory. ADAA/PDS paired adoption requires independent admission of the exact source and portfolio lineage; a release candidate cannot authorize its own admission. Unchanged artifacts may be reused after their required checks; source HOLD is not a release approval.

Reader-facing System pages remain SlackQuant-owned source. Completed-performance evidence is supplied through dedicated public-safe data artifacts; a routine evidence refresh must never copy a project-local `page.tsx`, registry, CSS, component, or editorial template into SlackQuant.

Shared repository source (`src/data/systems.ts`, `src/data/methods.ts`, shared CSS/components, platform validators, navigation, sitemap, CI) is edited directly in SlackQuant and never copied from a strategy-local handoff during a routine data/dashboard refresh.

## Current system boundaries

- **PDS:** source-owned PDS controller; PDS artifacts only. The SlackQuant `publish-pds-public.ps1` file is a compatibility delegate to that controller, not a second release implementation.
- **Equity Alpha:** routine strategy publish may replace only `public/dashboards/equity-alpha/**`; the system page and shared source are SlackQuant-owned.
- **MVAR (stable internal identifier F2R):** source-owned ML/Chronos computation remains private and independent. The first-party static public viewer at `/systems/mvar/dashboard/` reads only the existing approved F2R PUBLIC_SAFE `public_state.json` snapshot. Routine MVAR publication updates only `public/data/systems/f2r/public_state.json` and, when completed history changes, the separately validated `live_evidence.json`. It must not mutate any SlackQuant page, component, stylesheet, registry, or other provider artifact. The prior standalone Streamlit deployment remains a rollback, not a second calculation authority. Use the bounded `scripts/sync-f2r-static-state.py` after the source-owned public-release review; the canonical release gate validates current Official/weights and cutoff parity.
- **ADAA:** source-owned private ADAA computation and validated PUBLIC_THIN snapshot feed a SHA256-pinned private Release, scoped platform Draft PR, independent canonical CI and GitHub Pages. The public operating dashboard is `/systems/adaa/dashboard/`; routine refreshes may modify only the reviewed static ADAA assets, not shared System-page code. The prior standalone Shiny deployment is a retained rollback until separately approved dependency/retirement gates. Its governed `PUBLIC_VIEW_SNAPSHOT` remains the distinct source for platform-owned **completed-month-only** performance evidence.
- **TFAA (stable internal identifier RAMA):** independent source-owned private model and derived-only, exact-hash approved public workspace. The first-party dashboard is `/systems/tfaa/dashboard/`; the only routine mutable platform artifact is `public/assets/systems/rama/index.html`, imported using `scripts/sync-rama-public-candidate.py`. Research and system links, wrapper, and approved artifact activate together. The canonical release gate checks the embedded derived state, portfolio weights, daily support and decision clocks without recalculating the model. No raw vendor data, private ledger, approval file or source path belongs in the platform. Frozen 25 bp paper evidence remains separate from 10 bp operating accounting. Standalone publication does not authorize inclusion in ADAA or PDS.
- **AFI:** independent fixed income model; the first-party reader is `/systems/afi/dashboard/`. Routine mutable scope is limited to the qualified source-owned derived reader `public/assets/systems/afi/index.html`; platform pages, registry and validators remain SlackQuant-owned. Completed daily evidence and catalog dates are read from that artifact. No raw inputs, fit state, private monitoring or unapproved downloads. Standalone admission does not authorize mixed portfolios or ADAA/PDS inclusion. A separate 60/40 composite requires source-owned consolidated accounting, synchronized provider clocks and its own admission.
- **Balanced Portfolio (EA / AFI 60:40):** independent unfunded model portfolio; routine mutable scope is limited to `public/data/systems/balanced-6040/model_state.json`, containing the separately approved derived completed history, target and drift weights, and dated model-monitoring marks with provenance. It consumes qualified EA and AFI outputs without acquiring their data or changing either model. The platform accepts only the admitted public schema; the review schema, raw inputs, private source receipts and unapproved artifacts remain outside public intake. Source changes invalidate dependent evidence under the common coordinator; no retrospective claim of contemporaneous execution or inclusion in ADAA/PDS. Platform source and existing release coordinator remain SlackQuant-owned.
- **Scenario Stress Lab:** standalone Streamlit deployment repository. Any dated example embedded on SlackQuant is separate from the current hosted scenario snapshot. Sync the example only from its exact qualified source artifacts; it does not establish the current hosted data date.

This separation prevents a dashboard refresh for one system from reverting newer platform work for another system.


## Live completed-performance evidence

The platform-owned `scripts/sync-live-system-evidence.py` imports only completed, public-safe ADAA/MVAR performance evidence into `public/data/systems/<system>/live_evidence.json`. PDS publication may invoke this importer after its source-owned provider refresh because PDS is already the canonical SlackQuant release path for the integrated portfolio surface. The importer is data-only: page/editorial source remains outside the mutation boundary. Current MTD and Preview are intentionally excluded from the System-page evidence blocks.
