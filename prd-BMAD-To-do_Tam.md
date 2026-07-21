---
title: To do — Todo App (Designer Track)
status: as-built prototype
created: 2026-07-17
updated: 2026-07-17
---

# PRD: To do — Todo App (Designer Track)

## 0. Document Purpose
This PRD defines the frontend prototype for a personal Todo application ("To do"), built from Spec-Driven Development principles to demonstrate the bridge between design specification and implementation. It is scoped for a designer/frontend track deliverable: mock data, no backend integration. This revision reflects the **as-built prototype**: every open question and assumption from the draft is folded into §8 Resolved Decisions, and §10 makes the visual system explicit so this document alone is sufficient to build the prototype from.

## 1. Vision
A simple, intuitive Todo app frontend that lets an individual manage personal tasks with total clarity and no friction. Every core action is available the instant the app opens, with no onboarding required. The prototype behaves like a production-ready frontend despite deliberately minimal scope, and is built in the **Nearform design system** (Midnight + Brand Green, Inter type, flat surfaces, understated motion).

## 2. Target User

### 2.1 Jobs To Be Done
- As an individual managing my own tasks, I want to capture, review, complete, and remove todos with zero setup friction.
- Single-user, personal-productivity context; no shared or collaborative use case.

### 2.2 Key User Journeys
- **UJ-1. Manage a task end to end.** Open the app (no auth, no onboarding), see current todos, create a new one (brief Loading State while it "saves"), mark one complete (instant, visually distinguished from active), and delete one no longer needed (confirm, then instant removal).
- **UJ-2. Open the app while data is loading.** The app simulates a network fetch with an artificial delay on initial open and on Create only, showing a considered Loading State before resolving to the Todo List, an Empty State, or an Error State. Complete and Delete remain instant, local, optimistic actions with no Loading State.

## 3. Glossary
- **Todo**: A single task with a short textual description, a completion status (active/complete), and a creation timestamp.
- **Active Todo**: A Todo whose completion status is incomplete.
- **Completed Todo**: A Todo whose completion status is complete; visually distinguished from Active Todos (dimmed, struck-through) and sorted below active items within the same list.
- **Loading State**: A UI state simulating in-flight data fetch or save, shown for an artificial delay before resolving to the Todo List, Empty State, or Error State.
- **Empty State**: The UI shown when no Todos exist.
- **Error State**: The UI shown when a simulated fetch or save fails.
- **Validation Error**: A UI state shown when a user's input fails a business rule (duplicate active content) before it is submitted for saving; distinct from Error State.

## 4. Features

### 4.1 Task Management
Core CRUD-equivalent behaviour over Todos, entirely against mock data. Realises UJ-1.

#### FR-1: Create Todo
User can create a new Todo with a short textual description. Subject to FR-8 (duplicate content check) and FR-7 (deterministic save failure on descriptions containing "error").
**Consequences (testable):**
- On submit, a brief Loading State renders (see FR-5), then the new Todo appears in the list with completion status "active" and a creation timestamp set to the moment of creation.
- New active todos appear at the top of the active group.

#### FR-2: View Todo List
User can view all current Todos immediately upon opening the app. Realizes UJ-1, UJ-2.
**Consequences (testable):**
- Todo List is the default view on app open. Active and Completed Todos are visually distinguishable at a glance: active todos are full-strength; completed todos are dimmed and struck-through.
- Completed todos remain in the same list (no separate section) and sort below active todos; within each group, newest first.
- The header shows a live count ("N active · M done").

#### FR-3: Complete Todo
User can mark an Active Todo as complete, and reverse a Completed Todo back to Active. Realizes UJ-1.
**Consequences (testable):**
- Completion status updates instantly with no perceptible delay and no Loading State; the toggle fills Brand Green with a check, the row dims and strikes through, and the item re-sorts into the completed group.

#### FR-4: Delete Todo
User can delete any Todo regardless of completion status, after confirming the action. Realizes UJ-1.
**Consequences (testable):**
- Tapping delete opens a confirmation dialog naming the task; the Todo is removed only on confirm. Cancel (or clicking the backdrop) dismisses with no change. Removal is instant, with no Loading State.
- The dialog is fully keyboard-operable: `[ASSUMPTION]` opening it moves focus inside (to Cancel, the non-destructive default); Tab / Shift+Tab cycle focus only between Confirm and Cancel (focus trap, can't tab out to the page behind it); Escape acts as Cancel; Enter or Space activates whichever button is focused; closing (by any path) returns focus to the DeleteButton that opened it.

### 4.2 UI States
The prototype handles all meaningful UI states, not just the happy path. Realizes UJ-2.

#### FR-5: Loading State
The app simulates a network fetch/save with an artificial delay on initial load and on Create only, then resolves to the Todo List, Empty State, or Error State. Complete and Delete are instant, optimistic actions and do not trigger a Loading State. Realizes UJ-2.
**Consequences (testable):**
- A polished Loading State (shimmer skeleton rows + status label) renders for a fixed short delay — **default 0.5s** (adjustable 0.5–3s via Tweaks) — on initial app load and on Create submit, before resolving. The submit button shows an inline spinner and is disabled while saving.
**Out of Scope:**
- No real network calls; delay is simulated against mock data only.

#### FR-6: Empty State
The app shows a considered Empty State when no Todos exist. **The app starts empty on first load.**
**Consequences (testable):**
- Empty State ("All clear") is visually distinct from the Error State and invites the user to create their first Todo.

#### FR-7: Error State
The app simulates a failure retrieving data (initial load / retry) and a failure saving a new Todo (Create), and shows a considered Error State in both cases.
**Consequences (testable):**
- On initial load or retry, failure fires randomly at a **default ~25% rate** (adjustable 0–100% via Tweaks).
- On Create submit, failure fires deterministically whenever the description contains "error" anywhere, case-insensitive — independent of the random rate, and checked only after the description has passed the FR-8 duplicate-content check.
- Either trigger replaces the entire content area with the Error State ("Something went wrong"), hiding the Todo List, in a red alert treatment, visually distinct from Empty and Loading, with a **Retry** action.
- Retry re-attempts the same operation: re-fetch on a load failure, re-save on a Create failure. Retrying a Create failure resubmits the same description, so a description containing "error" fails every retry until the user edits it.

### 4.3 Duplicate Todo Prevention

#### FR-8: Duplicate Content Validation
On Create submit, the system checks the new Todo's description against existing **Active** Todos only, case-insensitive. Completed Todos are excluded; reusing a Completed Todo's text is allowed. Realizes UJ-1.
**Consequences (testable):**
- If a case-insensitive match against an Active Todo is found, the Todo is not created and no Loading State is shown (rejected before the simulated save).
- A Validation Error renders inline at the input, in a **red** alert treatment, naming the specific conflicting Todo ("You already have an active task called '{description}'.").
- The input retains the user's typed text so they can edit it in place; the field is re-submittable once edited.
**Out of Scope:**
- No real-time/as-you-type duplicate checking; the check runs on submit only.

**Feature-specific NFRs:**
- All interactive components (buttons, toggles, list items) implement hover, active, and disabled states.
- Layout adapts appropriately across desktop and mobile screen sizes (single centred column, max width ~600px, fluid padding).
- The `DeleteConfirmDialog` is keyboard-operable: focus trap, Escape to cancel, Enter/Space to activate the focused button, focus returns to the triggering `DeleteButton` on close (see FR-4).

## 5. Non-Goals (Explicit)
- No user accounts or authentication.
- No task prioritisation, deadlines, filtering, sorting, notifications, search, or pagination.
- No backend integration; mock data only. State is in-memory and resets on reload.

## 6. MVP Scope

### 6.1 In Scope
- Create, view, complete, delete Todos (FR-1 through FR-4).
- Loading, Empty, and Error UI states (FR-5 through FR-7).
- Duplicate content validation on Create, against Active Todos only (FR-8).
- Full interaction states (hover, active, disabled) on all components.
- Responsive layout, desktop and mobile.

### 6.2 Out of Scope for MVP
- Everything in §5. Component architecture should not preclude adding these later, but they are not built now.

## 7. Success Metrics
Success: the prototype is complete across all four core flows and all three UI states, and the specifications visibly guided the implementation. No quantitative metrics; judged on completeness and craft.

## 8. Resolved Decisions
- **Completed todo placement:** Completed todos **stay in the list**, dimmed and struck-through, sorted below active items (resolves the draft's open question on completed-todo display).
- **Initial data:** The app opens to the **Empty State** (no seeded todos).
- **Error trigger:** Load failure fires **randomly** on initial load and retry (~25% default), simulating an unreliable fetch. (Narrows the draft's FR-7, which also covered save failures — the as-built limits simulated failure to fetch/retrieval only; Create failures are not modeled.)
- **Loading delay:** **0.5s** default (was ~1–2s assumption in the draft), adjustable via Tweaks.
- **Loading scope split:** Complete and Delete stay instant/optimistic; only Create and initial load show the Loading State.
- **Delete confirmation:** Delete gained a confirmation dialog; removal is instant only after confirming.
- **Duplicate prevention:** Case-insensitive, against Active Todos only; runs on submit; surfaces a named Validation Error distinct from the Error State.
- **New-todo list position:** New active todos appear at the **top** of the active group (resolves the draft's Story-1 assumption).
- **Search / pagination rejected** as the mechanism to demonstrate a Loading State; resolved with a simulated fetch/save delay instead.

## 9. Screens, components, and user flows

Single-surface app (no navigation); "screens" are the content-area states of one shell.

**Component hierarchy**
- `AppShell`
  - `Header` — title "To do_" (Brand Green trailing underscore) + live count
  - `NewTodoForm`
    - `TextInput`
    - `SubmitButton` — "Add" (dark-blue label on Brand Green); spinner + disabled while submitting
    - `ValidationErrorMessage` — conditional (FR-8), red treatment, names the conflicting Todo
  - `ContentArea` — renders exactly one of:
    - `LoadingState` (FR-5: shimmer skeletons + label)
    - `EmptyState` (FR-6)
    - `ErrorState` (FR-7) + `RetryButton`
    - `TodoList`
      - `TodoItem` × N
        - `CompletionToggle` (FR-3)
        - `DescriptionText`
        - `Timestamp` — format: **Month day, time** (for example "Jul 17, 2:30 PM")
        - `DeleteButton` (FR-4)
  - `DeleteConfirmDialog` — conditional overlay (FR-4): `ConfirmButton`, `CancelButton`

**User flows**
- **Flow A — App load:** open → LoadingState → resolves to EmptyState (default), TodoList (has items), or ErrorState (random simulated failure, with Retry).
- **Flow B — Create Todo:** type → submit → duplicate check against Active Todos (case-insensitive) → match: no save, red ValidationErrorMessage names the conflict, input retained, re-submittable → no match: LoadingState → save attempt → description contains "error" (case-insensitive): ErrorState replaces the content area, hides the list, Retry resubmits the same description (fails again while it contains "error") → description clean: Todo saved, appears at top of the active group.
- **Flow C — Complete / un-complete:** tap toggle → instant optimistic flip, re-sorts, no LoadingState.
- **Flow D — Delete:** tap delete → DeleteConfirmDialog → confirm: instant removal / cancel: dismissed, no change.

## 9.1 Component & state reference, by page

Named against the §10 Nearform palette. Base colours (Midnight, Brand Green, red, surfaces) come straight from the as-built PRD. Interaction-state colours (hover, pressed, disabled, focus) were never specified anywhere upstream — every one below is `[ASSUMPTION]` and needs a designer's sign-off before build, not just mine.

**Persistent chrome (all pages)**

| Component | State | Colour | Notes |
|---|---|---|---|
| `Header` title text | static | Midnight `#000E38` | "To do"; Inter, weight 500/Medium, fluid size `clamp(28px, 6vw, 40px)` (40px desktop → 28px narrow mobile) |
| `Header` trailing underscore | static | Brand Green `#00E5A4` | per §10 |
| `Header` live count | static | Midnight `#000E38`, `[ASSUMPTION]` ~70% opacity (secondary weight vs. title) | "N active · M done" |
| `TextInput` (NewTodoForm) | enabled | Midnight `#000E38` text on white `#FFFFFF` / `#F4F8FA` surface, `[ASSUMPTION]` 1px border Midnight @ 20% | |
| `TextInput` | focus | `[ASSUMPTION]` border Brand Green `#00E5A4`, 2px | |
| `TextInput` | error (FR-7/FR-8 hit) | `[ASSUMPTION]` border/ring red `#D92D20` | shared by Validation Error and the "error"-named save failure |
| `TextInput` | disabled (while saving) | `[ASSUMPTION]` background `#F4F8FA`, text Midnight @ ~50% opacity | |
| `SubmitButton` ("Add") | enabled | Brand Green `#00E5A4` fill, Midnight `#000E38` label | dark label on light accent, per as-built |
| `SubmitButton` | hover | `[ASSUMPTION]` Brand Green darkened ~10% | |
| `SubmitButton` | pressed | `[ASSUMPTION]` Brand Green darkened ~20% | |
| `SubmitButton` | disabled (saving) | `[ASSUMPTION]` Brand Green @ ~40% opacity, spinner in Midnight | |
| `ValidationErrorMessage` | shown | red `#D92D20` text, `[ASSUMPTION]` no background fill (text-only, sits under input) | static; no interactive states |

**Loading page**

| Component | State | Colour | Notes |
|---|---|---|---|
| `LoadingState` skeleton rows | static | `[ASSUMPTION]` base `#F4F8FA`, shimmer sweep at Midnight @ ~8% opacity | |
| `LoadingState` status label | static | Midnight `#000E38` | |

**Empty page**

| Component | State | Colour | Notes |
|---|---|---|---|
| `EmptyState` "All clear" copy | static | Midnight `#000E38` | `[ASSUMPTION]` text-only invite, no separate CTA button — FR-6 doesn't specify one; confirm before build |

**Error page**

| Component | State | Colour | Notes |
|---|---|---|---|
| `ErrorState` "Something went wrong" copy | static | red `#D92D20` | |
| `RetryButton` | enabled | Confirmed from screenshot: white/transparent background, `~1.5px` Midnight `#000E38` border, Midnight `#000E38` label — outline style, not the red fill previously assumed | corrects the earlier guess; red is reserved for the error icon/copy, not this button |
| `RetryButton` | hover | `[ASSUMPTION]` background tints to Midnight @ ~5% | not visible in the screenshot, still inferred |
| `RetryButton` | pressed | `[ASSUMPTION]` background tints to Midnight @ ~10%, or border/text darken slightly | still inferred |
| `RetryButton` | disabled | not applicable — always actionable when the Error State is showing | |

**Todo list page — `TodoItem`**

| Component | State | Colour | Notes |
|---|---|---|---|
| `CompletionToggle` | unchecked (active todo) | `[ASSUMPTION]` outline circle, Midnight @ 40% border, transparent fill | |
| `CompletionToggle` | checked (completed) | Brand Green `#00E5A4` fill, check glyph in Midnight `#000E38` | per FR-3, only fully-specified toggle state |
| `CompletionToggle` | hover (unchecked) | `[ASSUMPTION]` border Midnight @ 70% | |
| `CompletionToggle` | hover (checked) | `[ASSUMPTION]` Brand Green darkened ~10% | |
| `CompletionToggle` | pressed | `[ASSUMPTION]` scale 0.95 + darken 10% from current state | |
| `CompletionToggle` | disabled | `[ASSUMPTION]` current-state colour @ ~40% opacity | e.g. mid-animation lock |
| `DescriptionText` | active todo | Midnight `#000E38`, full opacity | |
| `DescriptionText` | completed todo | Midnight `[ASSUMPTION]` @ ~50% opacity, strikethrough | per as-built "dimmed and struck-through" |
| `Timestamp` | static | `[ASSUMPTION]` Midnight @ ~60% opacity (secondary) | smaller than description, format "Jul 17, 2:30 PM" |
| `DeleteButton` | enabled | `[ASSUMPTION]` Midnight icon @ ~70% opacity, transparent background | |
| `DeleteButton` | hover | `[ASSUMPTION]` red `#D92D20` tint appears on icon/background, signalling destructive intent | |
| `DeleteButton` | pressed | `[ASSUMPTION]` red darkened ~15% from hover | |
| `DeleteButton` | disabled | `[ASSUMPTION]` icon @ ~30% opacity | |

**Delete confirmation overlay**

| Component | State | Colour | Notes |
|---|---|---|---|
| Dialog surface | static | white / `#F4F8FA`, `[ASSUMPTION]` 1px border, drop shadow | per §10, the only shadow in the whole UI |
| `ConfirmButton` | enabled | `[ASSUMPTION]` red `#D92D20` fill, white label | destructive action gets the warning colour here, unlike Retry |
| `ConfirmButton` | hover / pressed | `[ASSUMPTION]` red darkened ~10% / ~20% | |
| `ConfirmButton` | keyboard focus | `[ASSUMPTION]` visible focus ring, `[ASSUMPTION]` Brand Green `#00E5A4` outline @ 2px offset | needed for the Tab/Enter flow in FR-4 |
| `CancelButton` | enabled | `[ASSUMPTION]` Midnight text, transparent or `#F4F8FA` background (secondary style) | initial focus target on open |
| `CancelButton` | hover | `[ASSUMPTION]` Midnight @ ~5% background tint | |
| `CancelButton` | keyboard focus | `[ASSUMPTION]` visible focus ring, `[ASSUMPTION]` Brand Green `#00E5A4` outline @ 2px offset | |

## 10. Visual System (Nearform)
- **Brand:** Nearform design system.
- **Colour:** Midnight `#000E38` text; Brand Green `#00E5A4` accents, CTAs, and the title's trailing underscore; red `#D92D20` reserved for Error State and Validation Error treatments. Flat white / `#F4F8FA` surfaces; no gradients.
- **Type:** Inter throughout; sentence case; headings Medium (500 weight). Title ("To do_"): Inter, weight 500/Medium, fluid size `clamp(28px, 6vw, 40px)` — 40px on desktop, scaling down to 28px on narrow mobile.
- **Motion:** Fades and micro-slides, 150–320ms, standard ease.
- **Surfaces:** 1px borders on cards; 8–12px corner radii, 4px on buttons/inputs; shadows reserved for the floating `DeleteConfirmDialog`.
- **Layout:** Single centred column, max width ~600px, fluid padding; responsive across desktop and mobile (NFR in §4.3).

## 11. User stories (UI-focused acceptance criteria)

**Story-1. Create Todo** (FR-1, FR-5, FR-8)
As a user, I can create a new todo by typing a description and submitting, so it appears in my list.
- Given the input has text, when I tap "Add", then the button shows a spinner and disables, and a Loading state renders in the content area.
- Given no Active Todo matches my description (case-insensitive), when Loading resolves, then the new Todo appears at the **top** of the active group with status Active and a creation timestamp ("Jul 17, 2:30 PM" format).
- Given an Active Todo already has this description (case-insensitive), when I submit, then no Loading state fires, nothing is saved, and a red Validation Error appears under the input naming the conflicting Todo.
- Given a Validation Error is showing, when I edit the input text, then the error clears and the field stays editable and re-submittable.
- Given a Completed Todo (not Active) has this exact description, when I submit, then the new Todo is created with no error.
- Given my description contains "error" anywhere (case-insensitive) and it passed the duplicate check, when Loading resolves, then the Error State replaces the entire content area (the list is hidden, not lost), with a Retry action that resubmits the same description and fails again until I edit it.

**Story-2. View Todo List** (FR-2, FR-5, FR-6, FR-7)
As a user, I can see my current todos immediately when I open the app.
- Given the app is opening, when data is loading, then shimmer skeleton rows + a status label render.
- Given todos exist, when Loading resolves, then the Todo List renders: active todos full-strength, completed todos dimmed and struck-through, sorted below active, newest-first within each group. The header shows "N active · M done".
- Given no todos exist (including first load), when Loading resolves, then the "All clear" Empty State renders, inviting me to create my first todo.
- Given the simulated fetch fails (~25% default rate), when Loading resolves, then the "Something went wrong" red Error State renders, visually distinct from Empty and Loading, with a Retry action.

**Story-3. Complete / un-complete Todo** (FR-3)
As a user, I can mark a todo complete, or reverse it back to active.
- Given an Active Todo, when I tap its completion toggle, then it fills Brand Green with a check, the row dims and strikes through, it re-sorts into the completed group, instantly, with no Loading state.
- Given a Completed Todo, when I tap its completion toggle, then its status reverts to Active instantly, re-sorts back into the active group, no Loading state.
- Given I hover or press the toggle, then it shows a distinct hover/active visual state; given it's disabled mid-action elsewhere, it shows a distinct disabled state.

**Story-4. Delete Todo** (FR-4)
As a user, I can delete a todo I no longer need, after confirming.
- Given any Todo, when I tap Delete, then a confirmation dialog appears naming the task, with a shadow (the only shadow in the UI), and focus moves into the dialog, landing on Cancel.
- Given the dialog is showing, when I tap Confirm, then the Todo is removed instantly, no Loading state.
- Given the dialog is showing, when I tap Cancel or click the backdrop, then the dialog dismisses and the Todo is unchanged.
- Given the dialog is showing, when I press Tab or Shift+Tab, then focus cycles only between Confirm and Cancel; it never leaves the dialog.
- Given the dialog is showing, when I press Escape, then it behaves exactly like Cancel.
- Given a button inside the dialog is focused, when I press Enter or Space, then it activates, same as a tap.
- Given the dialog closes by any path, when it closes, then focus returns to the `DeleteButton` that opened it.

## Decisions
- **2026-07-17**: Rejected adding search and pagination as the mechanism to demonstrate a Loading State. Both conflict with the original PRD's explicit v1 non-goals (filtering/sorting-adjacent, and pagination introduces new state the four-action scope never needed). Resolved instead with a simulated fetch/save delay (FR-5) against mock data, no new user-facing capability.
- **2026-07-17**: Resolved conflict between the original PRD's "instant, no perceptible delay" requirement and the new Loading State. Split by action: Complete and Delete stay instant and optimistic (local state only); Create and initial load show the Loading State, since only those represent a "save" or "fetch" worth simulating. Delete additionally gained a confirmation step per user decision, so it is instant only after confirming.
- **2026-07-17**: Added duplicate-content prevention on Create (FR-8). Matching is case-insensitive against Active Todos only; Completed Todos are exempt, so reusing a completed task's text is allowed. Validation runs on submit (not as-you-type), and surfaces a named Validation Error rather than a generic rejection, distinct from the simulated Error State (FR-7).
- **2026-07-17**: Merged in the as-built PRD's resolutions and Nearform visual system. All prior `[ASSUMPTION]` tags and the one open question (completed-todo placement) are now resolved — see §8. One scope narrowing carried over from the as-built doc without further confirmation: FR-7's Error State now models fetch/load failure only (~25% random rate on load and retry), not save/Create failure, which the original draft's Glossary language had left open to either. Flagging it here since it's a real (if minor) scope change, not just added detail.
- **2026-07-17**: Reopened save-time failure on FR-7, alongside (not replacing) the random ~25% load/retry failure. Trigger is deterministic: any Create description containing "error" (case-insensitive), checked after FR-8's duplicate check passes. Surfaces as the same Error State, full content-area swap (list hidden, not lost), Retry re-attempts the identical save — so a description with "error" in it fails on every retry until edited. This is a demo/QA hook, not a real validation rule; it isn't listed as a Non-Goal exception because it doesn't add user-facing capability, only a way to deliberately exercise the Error State.
- **2026-07-17**: Added a per-page component/state colour reference (§9.1) mapping every named component to hover/pressed/disabled/focus treatments. Base colours are sourced from the as-built PRD's §10 palette; every interaction-state value is a `[ASSUMPTION]` since none were specified upstream — flagged individually rather than presented as settled, and called out here as a batch since it's the largest single set of unconfirmed inferences in the document. Needs designer sign-off before build.
- **2026-07-17**: Added keyboard operability to `DeleteConfirmDialog` (FR-4), reported broken in the built prototype. Standard modal pattern applied as `[ASSUMPTION]`: focus enters on open (lands on Cancel, the non-destructive default), Tab/Shift+Tab trapped inside, Escape = Cancel, Enter/Space activates the focused button, focus returns to the triggering DeleteButton on close. No other component's keyboard behavior was in scope for this pass; NewTodoForm, CompletionToggle, and DeleteButton keyboard operability remain unaddressed and are worth a follow-up if this matters beyond the modal.
- **2026-07-17**: Corrected `RetryButton`'s enabled colour in §9.1 against a screenshot of the built Error State: it's an outline button (white/transparent fill, Midnight border and label), not the filled red assumed earlier. Hover and pressed states still aren't visible in a static screenshot, so those remain `[ASSUMPTION]`.
