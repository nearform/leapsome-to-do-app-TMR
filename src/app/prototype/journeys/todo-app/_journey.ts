import type { JourneyConfig } from "@/lib/types/journey";

export const journey: JourneyConfig = {
  id: "todo-app",
  title: "To do",
  description:
    "Personal todo prototype: create, complete, and delete with loading, empty, error, and duplicate validation",
  status: "in-progress",
  pages: [
    {
      id: "app",
      name: "To do",
      path: "/prototype/journeys/todo-app/app",
      description: "Single-surface personal todo manager",
      height: 900,
    },
  ],
};
