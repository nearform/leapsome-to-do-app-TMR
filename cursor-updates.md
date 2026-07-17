# Cursor Updates

Changelog of changes made during development sessions.

---

## 2026-07-17

### To do — PRD prototype (as-built)
- Rebuilt journey `todo-app` at `/prototype/journeys/todo-app/app` from the attached PRDs: empty start, skeleton loading (0.5s default), random load error (~25%), Tweaks for delay/error rate, create/complete/delete-with-confirm, duplicate active validation, header count, responsive max-width ~600px column.
- Registered in `journeys-registry.ts`; helpers in `src/lib/data/todos.ts` and types in `src/lib/types/todo.ts`.
- Set Add button background to Brand Green (`#00E5A4` / `bg-nf-green`) with Midnight label for contrast.
- Fixed `AlertDialog` keyboard support: initial focus into the dialog, Tab/Shift+Tab focus trap, Escape to close, and focus restore on dismiss.
- Updated look/feel and behaviour from PRD canvas v3: Nearform palette (§9.1/§10), Brand Green completion toggle + Midnight check, text-only Empty State, red Error/Retry treatments, create save failure when description contains "error", dialog Cancel focus + Confirm CTA, focus return to Delete trigger.
- Matched attached mock: `bg-nf-midnight-10` page, green accent bar + bold “To do_”, dashed empty-state card with mint check icon, mock copy, DS tokens (`nf-*`, `decorative-accent`, `error`), generous spacing.
- Restyled delete dialog to match mock: “Delete this task?”, slate backdrop, 20px radius card, Cancel outline + purple (`nf-purple`) Delete CTA, tighter title/body spacing.
- Forced modal mock styles (`!rounded-[20px]`, slate backdrop, purple Delete / outline Cancel) so DS defaults no longer override the attached design.
- Set “To do_” title to Inter Medium (`font-medium` / 500) with fluid size `clamp(28px, 6vw, 40px)`.
- Restyled Error State to match mock: white card, pink circular “!” badge, Midnight headline, simulated-failure copy, outline navy Retry button.
- Retry clears the input field; create failures return to the list/empty state without re-submitting the failing description.

### Cleared all journeys and prototypes
- Removed every journey folder under `src/app/prototype/journeys/` (including Todo App) and related mock data/types (`todos.ts`, `todo.ts`).
- Emptied `journeys-registry.ts` and `public/screenshots/manifest.json`; left prototype/canvas infrastructure in place for new journeys.
- Updated README, start-here, and installation docs to reflect an empty journey workspace.

### Removed banking sample journey
- Deleted `src/app/prototype/journeys/banking/`, `src/lib/data/banking.json`, and `public/screenshots/banking/`.
- Cleared banking entries from `journeys-registry.ts` and `public/screenshots/manifest.json`.

### Todo App prototype journey
- Built then later removed the PRD-driven personal Todo app journey (see “Cleared all journeys” above).

---

## 2026-05-11

### Prototype hydration fix + screenshot refresh
- Fixed an SSR/CSR hydration mismatch in `src/app/prototype/page.tsx`: the dev-only "Refresh Screenshots" button gated on `typeof window !== "undefined" && window.location.hostname === "localhost"`, which evaluates to `false` on the server and `true` in the browser, causing the next sibling (`<Link href="/canvas">`) to swap places between SSR and hydration. Replaced with a `useState` + `useEffect` pair so `isDev` only flips on after mount.
- Centred the QR-code overlay on the prototype journey cards (`justify-start` → `justify-center`) — designer tweak.
- Re-captured `public/screenshots/banking/login/latest.png` and `public/screenshots/banking/dashboard/latest.png` with the new Nearform branding via `npm run screenshots`, and committed the refreshed `public/screenshots/manifest.json`.

### Nearform brand redesign of the design system
- Rewired the Tailwind tokens around the Nearform brand: added a full `nf.*` palette (Midnight, Green, Purple, Blue, Grey with shades) in `tailwind.config.ts`, plus `text-on-accent` and `decorative-accent` semantic colors.
- Squared the radius scale: every named alias (`xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl`) now resolves to `0px`. Only `rounded-full` keeps a value, so circular controls (avatars, switch tracks/thumbs, slider thumbs, progress bars, FAB) still render correctly.
- Added Bitter as a second `localFont` in `src/app/layout.tsx` and exposed it via `--font-bitter`. Tailwind now exposes `font-serif`, `font-display`, and `font-bitter` for callouts; Inter remains the default sans.
- Rewrote `src/app/globals.css` with a surface-aware token model:
  - Light theme: white page, Midnight text, Midnight CTAs with white text, brand Blue focus ring.
  - Dark theme: Midnight page, white text, Green CTAs with Midnight text, Green focus ring.
  - Added `.surface-inverse` helper class that re-scopes the same CSS variables inside its subtree so a hero band (or header) flips to the opposite surface without changing the page theme.
- Fixed every WCAG-failing white-on-Green pairing by switching components from hardcoded `text-white` to `text-on-accent`: `button` (solid primary + positive), `badge` (solid info + success), `fab`, `tabs` (active state), `checkbox` (check icon).
- Bumped accessibility sizing: button heights now hit 44px at default (`md`); inputs, cards, checkboxes, and radio indicators got the same treatment. Focus-ring offset bumped from 2 to 4 across button, switch, select, alert, link, pressable, and tabs.
- Updated `src/app/design-system/foundations/page.tsx` with the new Nearform palette swatches (Midnight, Green, Purple, Blue, Grey shade scales), an accent surface-aware demo, a side-by-side `surface-inverse` demo, and a Bitter callout sample.
- Added a brand hero band to `src/app/design-system/page.tsx` that uses `.surface-inverse` to demonstrate the pattern in both themes.
- Refreshed `README.md` features list and root-layout metadata to reflect the Nearform brand.

### Brand follow-ups
- Squared off the "Horizontal ScrollView" filter chip wrapper on `src/app/design-system/page.tsx` (was `rounded-full`, now `border border-border-decorative`) and replaced the pill bars in the foundations spacing-scale demo with rectangular ones.
- Updated the foundations Border Radius documentation to reflect that every named alias resolves to `0px` and only `rounded-full` keeps a value.
- Browser-verified the redesign across `/design-system`, `/design-system/foundations`, and `/prototype/journeys/banking/login` in both light and dark modes.

---

## 2026-04-07

### Prototype Screenshot System
- Added `jszip` dependency and `puppeteer` devDependency; added `screenshots` and `screenshots:desktop` npm scripts
- New `src/lib/config/device-mode.ts` — shared `DEVICE_PRESETS` config and `DEFAULT_DEVICE_MODE = "mobile"`
- New `src/lib/context/DeviceModeContext.tsx` — React context for device mode state
- New `src/app/api/journeys/route.ts` — GET endpoint returning all journeys from registry (used by Puppeteer script)
- New `src/app/api/capture-screens/route.ts` — dev-only POST endpoint that spawns the capture script
- New `scripts/capture-screens.mjs` — Puppeteer batch script: captures full-page screenshots for every journey page, writes `public/screenshots/{journeyId}/{pageId}/latest.png`, archives up to 3 prior versions, writes `manifest.json`
- Updated `src/app/page.tsx` — added Global Variables panel below nav cards showing current `DEVICE_MODE` as a read-only pill toggle
- Overhauled `src/app/prototype/page.tsx` — full-width layout, 600px screenshot cards with QR hover overlay, per-card `⋮` context menu (open screenshot / open live page / history), download ZIP button, dev-only refresh screenshots button, manifest-driven screenshot display
- Updated `src/app/prototype/journeys/page.tsx` — journey cards now link to first page of journey instead of deleted overview page
- Updated `.cursor/rules/journey-workflow.mdc` — removed journey overview page pattern, added explicit warning against creating root `page.tsx` in journey folders, added `npm run screenshots` to designer workflow

---

## 2025-03-10

### Add Service Blueprint Miro skill (Option B)
- Pulled content from remote branch `add-service-blueprint-miro-skill` without merging.
- Extracted skill into `.cursor/skills/nf-workshop-facilitation-assistant/service-blueprint-miro/` (README.md, SKILL.md, references/, service-blueprint-miro.skill).
- No merge conflicts; local layout unchanged.

### Merge branches and push main
- Committed local restructure (root .cursor, docs, package at root; removed packages/Design Scaffolding Mobile).
- Merged origin/main and remote feature branches into main; pushed main to origin.

### Remove duplicate service-blueprint-miro (old path)
- Deleted `skills/workshop-facilitation-assistant/service-blueprint-miro/`; canonical location is `.cursor/skills/nf-workshop-facilitation-assistant/service-blueprint-miro/`.

### README: add migration plan documentation
- Linked [docs/migration-plan.md](docs/migration-plan.md) in Documentation section and under Customization (design system replacement).

