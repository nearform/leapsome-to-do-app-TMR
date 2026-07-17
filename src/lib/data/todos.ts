import type { Todo } from "@/lib/types/todo";

export function createTodoId(): string {
  return `todo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Case-insensitive duplicate check against Active Todos only (FR-8).
 * Completed Todos are excluded.
 */
export function findDuplicateActiveTodo(
  todos: Todo[],
  description: string
): Todo | undefined {
  const normalized = description.trim().toLowerCase();
  if (!normalized) return undefined;

  return todos.find(
    (todo) =>
      todo.status === "active" &&
      todo.description.trim().toLowerCase() === normalized
  );
}

/** Format: "Jul 17, 2:30 PM" per as-built PRD. */
export function formatTodoTimestamp(iso: string): string {
  const date = new Date(iso);
  const monthDay = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${monthDay}, ${time}`;
}

/** Active first, then completed; newest first within each group (FR-2). */
export function sortTodos(todos: Todo[]): Todo[] {
  const rank = (status: Todo["status"]) => (status === "active" ? 0 : 1);
  return [...todos].sort((a, b) => {
    const byStatus = rank(a.status) - rank(b.status);
    if (byStatus !== 0) return byStatus;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function simulateDelay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** Random fetch failure for FR-7 (default ~25%). */
export function shouldSimulateFetchFailure(errorRate: number): boolean {
  if (errorRate <= 0) return false;
  if (errorRate >= 1) return true;
  return Math.random() < errorRate;
}

/**
 * Deterministic Create save failure (FR-7): description contains "error"
 * anywhere, case-insensitive. Checked only after FR-8 duplicate validation.
 */
export function descriptionTriggersSaveError(description: string): boolean {
  return description.toLowerCase().includes("error");
}
