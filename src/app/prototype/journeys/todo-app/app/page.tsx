"use client";

import { TodoAppView } from "../components/todo-app-view";

/**
 * To do — single-surface personal task manager.
 * Implements FR-1–FR-8 from the Todo App PRD (as-built): create, view,
 * complete, delete with loading / empty / error states and duplicate validation.
 */
export default function TodoAppPage() {
  return <TodoAppView />;
}
