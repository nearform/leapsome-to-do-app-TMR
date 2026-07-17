/**
 * Todo type definitions for the "To do" prototype (PRD as-built).
 */

export type TodoStatus = "active" | "completed";

export interface Todo {
  id: string;
  description: string;
  status: TodoStatus;
  /** ISO 8601 creation timestamp */
  createdAt: string;
}

export type ContentState = "loading" | "list" | "empty" | "error";

/** Prototype Tweaks — adjustable simulated network behaviour (FR-5, FR-7). */
export interface TodoTweaks {
  /** Artificial delay in ms for load/create (default 500; range 500–3000). */
  delayMs: number;
  /** Chance 0–1 that a load/retry fails (default 0.25). */
  errorRate: number;
}

export const DEFAULT_TODO_TWEAKS: TodoTweaks = {
  delayMs: 500,
  errorRate: 0.25,
};
