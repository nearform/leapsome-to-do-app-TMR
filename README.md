[README.md](https://github.com/user-attachments/files/30132554/README.md)
# To do — Todo App (Designer Track prototype)

A frontend-only Todo app prototype demonstrating Spec-Driven Development: a PRD defines the behavior, states, and visual system; the prototype is built to match it; and the PRD is updated back when the build surfaces a decision the spec hadn't made yet.

No backend. All data is static/mock, in-memory, with simulated network delays and failures to exercise loading and error states on purpose.

## Tech stack

- **Next.js 16** (App Router)
- **React 19**, **TypeScript**
- **Tailwind CSS** + **CVA** / **tailwind-merge** for variant styling
- **Gluestack-style UI components** (`prototype-ui`) — compound patterns, built for RN-ready reuse
- **Lucide** icons
- **Nearform design tokens** (Midnight `#000E38`, Brand Green `#00E5A4`, Inter)
- Static/mock data only — no backend or API; in-memory state with simulated delays and failures

## Setup

Requires Node 20+ (Next.js 16 / React 19 baseline — `[ASSUMPTION]`, confirm against your actual `.nvmrc`/`engines` field if one exists).

```bash
git clone https://github.com/nearform/leapsome-to-do-app-TMR
cd leapsome-to-do-app-TMR
npm install
npm run dev
```

Open `http://localhost:3000`.

## The PRD is the source of truth

This repo ships alongside a PRD document (`prd-BMAD-To-do_Tam.md`) that defines:

- The four core actions and three UI states (§4)
- Every functional requirement, numbered and stable (FR-1 through FR-8)
- The full visual system — brand, colour, type, motion, surfaces (§10)
- A per-page, per-component, per-state colour reference (§9.1)
- A dated decision log explaining every deviation from the original scope, and why

If the code and the PRD ever disagree, that's a bug in one of them — not a judgment call to make silently. Update the PRD first, log the reasoning, then change the code.

## AI-assisted, spec-driven workflow

This prototype wasn't built from the PRD once and left alone — the PRD and the Cursor build stayed in a loop:

1. **Draft PRD.** A short designer-track brief defined the four core actions, mock data, and the three required UI states, with explicit non-goals (no accounts, no search, no filtering/sorting, no pagination, no backend).
2. **Reconciliation via a PRD coach persona in Claude.** Each change during implementation was brought back to a structured PRD-coaching conversation rather than just typed into the doc. Every proposed deviation from the original scope was surfaced as an explicit conflict *before* being accepted — for example, a request to add search and pagination to demonstrate a loading state was flagged as scope creep into the PRD's own non-goals, and rejected in favor of a simulated fetch delay instead. Accepted changes were logged with a dated rationale in the PRD's Decisions section, so the "why" survives even after the "what" is old news.
3. **Diagramming before building.** Branching logic (notably the Create-todo flow: duplicate check → loading → save success or deterministic/random failure) was sketched with Claude's inline diagram tool and confirmed before it was implemented in Cursor, catching one real conflict early — the original "instant, no perceptible delay" requirement directly contradicted showing a loading spinner on every action, resolved by splitting instant (Complete/Delete) from loading (Create/initial load).
4. **Screenshots closed the loop.** Once built in Cursor, screenshots of the actual UI were fed back into the PRD conversation to correct assumptions that didn't survive contact with a real build — e.g. the Retry button was assumed to be a filled red CTA; the real build uses an outline button (Midnight border and label), and §9.1 was corrected against the screenshot rather than left as a stale guess.
5. **Net effect:** the PRD's component/state reference and visual system sections track the actual build, not a one-time brief — treat them as living documentation, not a historical artifact.

## Intentional scope tweaks vs. the original brief

Added deliberately, each cross-referenced in the PRD's Decisions log:

- **Duplicate-content validation** on Create (FR-8) — case-insensitive, Active todos only, with a named, actionable Validation Error.
- **Deterministic error trigger:** a description containing "error" (case-insensitive) fails the save on purpose, alongside the original random ~25% load/retry failure (FR-7) — a repeatable way to demo the Error State on demand.
- **Keyboard accessibility** on the delete-confirmation modal (FR-4): focus trap, Escape to cancel, Enter/Space to activate, focus returns to the triggering button on close.
- **Explicit Nearform visual system** and a full per-component, per-state colour reference (§10, §9.1), so the prototype can be rebuilt or extended from the PRD alone.

Rejected, to stay inside the original non-goals:

- **Search and pagination** were proposed as a way to demonstrate the loading state and explicitly turned down — both are adjacent to the PRD's stated exclusions (filtering, sorting, pagination), and a simulated delay achieves the same demo goal without adding user-facing scope.

## What I learned

Going through this project taught me that Claude isn't just a drafting tool for a PRD, it's a workflow: the PRD-coach persona and its inline diagramming kept every scope change honest against the original brief instead of letting requirements drift silently, while Cursor turned that same spec into a real, working prototype I could screenshot and feed straight back into the PRD conversation to correct assumptions that didn't survive contact with the build. Layering in other AI tools for brainstorming, deep research on benchmarks and comparable products, mapping the opportunity space, and pulling in best-practice patterns for design and requirements structure meant discovery and requirements work that used to take days of scattered research collapsed into a tight, traceable loop — and the artifacts that came out the other side (the PRD, the component/state reference, the user stories) were specific and testable enough that a developer could pick them up and build without having to chase me down for the decisions behind them.

## Known open items

Flagged in the PRD rather than guessed silently — confirm before treating these as final:

- Most hover/pressed/disabled colours in §9.1 are `[ASSUMPTION]`, derived from the confirmed base palette, not from a design file.
- Whether the Empty State needs its own CTA button or stays copy-only.
- Keyboard operability is only specified for the delete modal; the input, submit button, and completion toggle don't have documented keyboard behavior yet.
