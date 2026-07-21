# Architecture — To do (Todo App, Designer Track)

Companion to `prd-BMAD-To-do_Tam.md`. That PRD is the spec of record for behavior, states, and the visual system (§4, §9, §9.1, §10) — this document describes how the code should be organized to satisfy it, not a replacement for it. If the two ever disagree, treat it as a bug in one of them, not a judgment call to make silently.

## 1. Overview

Frontend-only prototype demonstrating Spec-Driven Development. No backend, no persistence beyond a single session — all "network" behavior (load latency, save latency, success/failure) is simulated client-side against in-memory mock data. State resets on reload by design (PRD §5, Non-Goals).

## 2. System context

Single-route Next.js App Router app, entirely client-rendered for the interactive parts. No auth, no external services, no API calls. The only "system" is the browser tab.

## 3. Tech stack & rationale

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router) | Routing/rendering shell with room to grow past a single view later |
| UI | React 19, TypeScript | Component model, type safety on the `Todo` shape and component props |
| Styling | Tailwind CSS + CVA + tailwind-merge | Utility styling with a typed variant API — lets §9.1's component/state colour matrix be expressed directly in code, not just documented |
| Components | Gluestack-style compound components (`prototype-ui`) | Compound patterns built for RN-ready reuse if this ever needs to become a native app |
| Icons | Lucide | |
| Design tokens | Nearform (Midnight `#000E38`, Brand Green `#00E5A4`, red `#D92D20`, Inter) | Mapped into the Tailwind theme so PRD §10 and the code share one source of values |
| Data | Static/mock, in-memory | No backend by design (PRD §5); delay and failure are simulated (FR-5, FR-7) |

## 4. Layered architecture

Three layers, one direction of dependency: components only ever call the state hook; the state hook is the only thing that talks to the simulated service layer. No component reaches past the hook to touch mock data or timers directly.

```mermaid
flowchart TD
  subgraph Browser["Browser session — Next.js client-only app"]
    A["Presentation components<br/>AppShell, TodoItem, dialogs"]
    B["useTodos state hook<br/>Todos, loading/error state"]
    C["Simulated service layer<br/>Mock data, delay, failure"]
    A --> B
    B --> C
  end
```

**Presentation components** are props-in, events-out. They hold no business logic — not the duplicate check, not the delay, not the failure trigger. That all lives one layer down.

**`useTodos`** is the single owner of: the todos array, the current content-area state (loading / list / empty / error), the validation-error state, and the actions (`create`, `complete`, `delete`, `retry`). It's the one place that decides, for example, whether a Create submission is a duplicate (FR-8) before ever calling the simulated service layer.

**The simulated service layer** owns the mock data seed, the artificial delay (default 0.5s, adjustable via Tweaks per FR-5), and the two independent failure triggers: the random ~25% rate on load/retry, and the deterministic "description contains 'error'" check on Create (FR-7). It has no knowledge of components or rendering — it's pure data and timing.

### Recommended module layout

Confirm against the actual repo — this is the structure the layering above implies, not a scan of the real filesystem:

```
app/
  layout.tsx
  page.tsx                  # renders AppShell
components/
  todo/
    app-shell.tsx
    header.tsx
    new-todo-form.tsx
    content-area.tsx
    loading-state.tsx
    empty-state.tsx
    error-state.tsx
    todo-list.tsx
    todo-item.tsx
    delete-confirm-dialog.tsx
hooks/
  use-todos.ts
lib/
  mock-data.ts             # seed = [] per FR-6's resolved "starts empty" decision
  simulated-service.ts     # delay + random/deterministic failure injection
  validation.ts            # FR-8 duplicate check
```

## 5. Component architecture

Mirrors the PRD's §9 component hierarchy, described here by responsibility rather than by state colour:

- **`AppShell`** — top-level container; calls `useTodos()` once, passes state and actions down as props. Owns which dialog (if any) is open.
- **`Header`** — pure presentational; live count derived from props, no logic of its own.
- **`NewTodoForm`** — controlled input; on submit, calls the hook's `create()` action and renders whatever the hook returns (loading, validation error, or nothing if it succeeded).
- **`ContentArea`** — a thin switch statement over the hook's content-area state (see §6); renders exactly one of `LoadingState`, `EmptyState`, `ErrorState`, or `TodoList`.
- **`TodoList` / `TodoItem`** — presentational, receives todos already sorted (active first, newest-within-group, per FR-2's resolved decision) and formatted (timestamp format per PRD §9).
- **`DeleteConfirmDialog`** — the one component with meaningful internal state: focus management. It owns the focus trap, Escape handling, and returning focus to the triggering `DeleteButton` on close (FR-4) — everything else about it (open/closed, which todo) is controlled by `AppShell`.

## 6. State machine

The content area is a strict single-active-state machine — exactly one of these renders at a time:

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> TodoList: has items
  Loading --> EmptyState: no items (first load)
  Loading --> ErrorState: fetch fails (~25% random) or save fails ("error" in description)
  ErrorState --> Loading: Retry
```

Two things worth calling out to whoever implements this:

- **Complete and Delete never touch this machine.** They're instant, optimistic, local mutations to the todos array — no Loading state, per the resolved conflict between the PRD's original "instant, no perceptible delay" requirement and the Loading State feature (see the PRD's Decisions log for the full reasoning).
- **Retry replays the same operation.** On a load failure, Retry re-fetches. On a Create failure, Retry resubmits the exact same description — which means a description containing "error" will fail every time until the user edits it. That's intentional (a repeatable way to exercise the Error State), not a bug to "fix" by clearing the input on failure.

## 7. Data model

```ts
type Todo = {
  id: string
  description: string
  status: "active" | "completed"
  createdAt: string // ISO timestamp; displayed as "Jul 17, 2:30 PM"
}
```

No fields for priority, due date, tags, or owner — deliberately, per the PRD's non-goals (§5). Adding them later shouldn't require restructuring this shape, just extending it.

## 8. Cross-cutting concerns

- **Duplicate validation (FR-8):** case-insensitive match against **Active** todos only; Completed todos are exempt. Runs before the simulated save, not as-you-type.
- **Accessibility:** the delete modal has documented keyboard behavior (focus trap, Escape, Enter/Space, focus return — FR-4). The input, submit button, and completion toggle do not yet have documented keyboard behavior — flagged as an open item in the PRD, worth a follow-up pass.
- **Styling/theming:** Tailwind theme extended with the Nearform tokens; CVA variants should map directly to the PRD's §9.1 component/state colour table. Most of that table is `[ASSUMPTION]` (hover/pressed/disabled/focus colours were never specified against a design file) — treat it as a starting point for implementation, not a locked spec.
- **Extensibility:** the layering in §4 exists so that future non-goals (search, filtering, sorting, pagination, accounts) can be added without restructuring `useTodos` or the component tree — they'd extend the service layer and the hook's action set, not replace them.

## 9. Traceability

Every component and state in this document maps back to a PRD FR ID. When in doubt about *what* to build, the PRD is the answer; this document is only about *where it lives* in the codebase.
