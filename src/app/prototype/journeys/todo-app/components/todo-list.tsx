"use client";

import { useRef } from "react";
import {
  Box,
  Check,
  Checkbox,
  CheckboxIcon,
  CheckboxIndicator,
  HStack,
  Icon,
  Pressable,
  Text,
  Trash2,
  VStack,
} from "@/components/prototype-ui";
import { formatTodoTimestamp } from "@/lib/data/todos";
import type { Todo } from "@/lib/types/todo";

interface TodoListProps {
  todos: Todo[];
  isDisabled: boolean;
  onToggle: (id: string) => void;
  onDeleteRequest: (todo: Todo, trigger: HTMLElement | null) => void;
}

export function TodoList({
  todos,
  isDisabled,
  onToggle,
  onDeleteRequest,
}: TodoListProps) {
  return (
    <VStack space="sm" className="w-full" role="list" aria-label="Todo list">
      {todos.map((todo, index) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          index={index}
          isDisabled={isDisabled}
          onToggle={onToggle}
          onDeleteRequest={onDeleteRequest}
        />
      ))}
    </VStack>
  );
}

interface TodoItemProps {
  todo: Todo;
  index: number;
  isDisabled: boolean;
  onToggle: (id: string) => void;
  onDeleteRequest: (todo: Todo, trigger: HTMLElement | null) => void;
}

function TodoItem({
  todo,
  index,
  isDisabled,
  onToggle,
  onDeleteRequest,
}: TodoItemProps) {
  const isCompleted = todo.status === "completed";
  const deleteRef = useRef<HTMLDivElement>(null);

  return (
    <Box
      role="listitem"
      className="todo-row-enter rounded-[8px] border border-nf-midnight/10 bg-white transition-colors duration-200 hover:border-nf-midnight/25"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <HStack className="items-start gap-3 px-3 py-3.5 sm:gap-3.5 sm:px-4 sm:py-4">
        <Box className={isCompleted ? "todo-check-pop mt-0.5" : "mt-0.5"}>
          <Checkbox
            value={todo.id}
            isChecked={isCompleted}
            onChange={() => onToggle(todo.id)}
            isDisabled={isDisabled}
            size="md"
            aria-label={
              isCompleted
                ? `Mark "${todo.description}" as active`
                : `Mark "${todo.description}" as complete`
            }
            className="active:scale-95"
          >
            <CheckboxIndicator
              className={[
                "rounded-[4px] border-nf-midnight/40 transition-all duration-150",
                "hover:border-nf-midnight/70",
                "data-[checked=true]:border-nf-green data-[checked=true]:bg-nf-green",
                "data-[hover=true]:data-[checked=true]:bg-nf-green-80 data-[hover=true]:data-[checked=true]:border-nf-green-80",
                "data-[disabled=true]:opacity-40",
              ].join(" ")}
            >
              <CheckboxIcon as={Check} className="text-nf-midnight" />
            </CheckboxIndicator>
          </Checkbox>
        </Box>

        <VStack space="xs" className="min-w-0 flex-1 pt-0.5">
          <Text
            className={
              isCompleted
                ? "break-words text-nf-midnight/50 line-through decoration-nf-midnight/40"
                : "break-words text-nf-midnight"
            }
          >
            {todo.description}
          </Text>
          <Text size="xs" className="tabular-nums text-nf-midnight-50">
            {formatTodoTimestamp(todo.createdAt)}
          </Text>
        </VStack>

        <Pressable
          ref={deleteRef}
          onPress={() => onDeleteRequest(todo, deleteRef.current)}
          isDisabled={isDisabled}
          accessibilityLabel={`Delete "${todo.description}"`}
          className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] text-nf-midnight/70 transition-colors duration-150 hover:bg-error-bg hover:text-error active:bg-error/20 disabled:opacity-30"
        >
          <Icon as={Trash2} size="sm" />
        </Pressable>
      </HStack>
    </Box>
  );
}
