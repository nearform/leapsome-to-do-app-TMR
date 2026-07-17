"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  Box,
  Button,
  FormControl,
  FormControlError,
  FormControlErrorIcon,
  FormControlErrorText,
  Heading,
  HStack,
  Input,
  InputField,
  Text,
  VStack,
} from "@/components/prototype-ui";
import {
  createTodoId,
  descriptionTriggersSaveError,
  findDuplicateActiveTodo,
  shouldSimulateFetchFailure,
  simulateDelay,
  sortTodos,
} from "@/lib/data/todos";
import {
  DEFAULT_TODO_TWEAKS,
  type ContentState,
  type Todo,
  type TodoTweaks,
} from "@/lib/types/todo";
import { TodoList } from "./todo-list";
import { EmptyState, ErrorState, LoadingState } from "./todo-states";
import { TodoTweaksPanel } from "./todo-tweaks";

type ErrorKind = "load" | "create";

export function TodoAppView() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [contentState, setContentState] = useState<ContentState>("loading");
  const [draft, setDraft] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [todoPendingDelete, setTodoPendingDelete] = useState<Todo | null>(null);
  const [tweaks, setTweaks] = useState<TodoTweaks>(DEFAULT_TODO_TWEAKS);
  const [errorKind, setErrorKind] = useState<ErrorKind | null>(null);
  const deleteTriggerRef = useRef<HTMLElement | null>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  const activeCount = useMemo(
    () => todos.filter((todo) => todo.status === "active").length,
    [todos]
  );
  const doneCount = useMemo(
    () => todos.filter((todo) => todo.status === "completed").length,
    [todos]
  );

  // Initial load once on mount (as-built: starts empty; ~25% random error).
  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setContentState("loading");
      setErrorKind(null);
      await simulateDelay(DEFAULT_TODO_TWEAKS.delayMs);
      if (cancelled) return;

      if (shouldSimulateFetchFailure(DEFAULT_TODO_TWEAKS.errorRate)) {
        setErrorKind("load");
        setContentState("error");
        return;
      }

      setTodos([]);
      setContentState("empty");
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const resolveListState = (nextTodos: Todo[]) => {
    setTodos(nextTodos);
    setErrorKind(null);
    setContentState(nextTodos.length === 0 ? "empty" : "list");
  };

  const handleDraftChange = (value: string) => {
    setDraft(value);
    if (validationError) setValidationError(null);
  };

  const saveTodo = async (description: string) => {
    setIsCreating(true);
    setContentState("loading");
    setValidationError(null);
    setErrorKind(null);
    await simulateDelay(tweaks.delayMs);

    // FR-7: deterministic create failure when description contains "error".
    if (descriptionTriggersSaveError(description)) {
      setIsCreating(false);
      setErrorKind("create");
      setContentState("error");
      return;
    }

    const nextTodo: Todo = {
      id: createTodoId(),
      description,
      status: "active",
      createdAt: new Date().toISOString(),
    };

    const nextTodos = sortTodos([nextTodo, ...todos]);
    setDraft("");
    setIsCreating(false);
    resolveListState(nextTodos);
  };

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    const description = draft.trim();
    if (!description || isCreating || contentState === "loading") return;

    // FR-8: validate before simulated save — no Loading State on duplicate.
    const duplicate = findDuplicateActiveTodo(todos, description);
    if (duplicate) {
      setValidationError(
        `You already have an active task called '${duplicate.description}'.`
      );
      return;
    }

    await saveTodo(description);
  };

  const handleToggle = (id: string) => {
    if (contentState === "loading" || isCreating) return;

    const nextTodos = sortTodos(
      todos.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              status: todo.status === "active" ? "completed" : "active",
            }
          : todo
      )
    );
    resolveListState(nextTodos);
  };

  const handleDeleteRequest = (todo: Todo, trigger: HTMLElement | null) => {
    deleteTriggerRef.current = trigger;
    setTodoPendingDelete(todo);
  };

  const handleConfirmDelete = () => {
    if (!todoPendingDelete) return;
    const nextTodos = todos.filter((todo) => todo.id !== todoPendingDelete.id);
    setTodoPendingDelete(null);
    resolveListState(nextTodos);
  };

  const handleRetry = () => {
    void (async () => {
      // Clear the input so create/"error" failures can recover without manual edits.
      setDraft("");
      setValidationError(null);

      if (errorKind === "create") {
        setErrorKind(null);
        setIsCreating(false);
        setContentState(todos.length === 0 ? "empty" : "list");
        return;
      }

      setContentState("loading");
      setErrorKind(null);
      await simulateDelay(tweaks.delayMs);

      if (shouldSimulateFetchFailure(tweaks.errorRate)) {
        setErrorKind("load");
        setContentState("error");
        return;
      }

      setContentState(todos.length === 0 ? "empty" : "list");
    })();
  };

  const formDisabled = isCreating || contentState === "loading";
  const sortedTodos = useMemo(() => sortTodos(todos), [todos]);
  const inputInvalid =
    Boolean(validationError) ||
    (errorKind === "create" && contentState === "error");

  return (
    <Box className="flex min-h-screen flex-col bg-nf-midnight-10">
      <Box className="mx-auto flex w-full max-w-[560px] flex-1 flex-col px-5 py-10 sm:px-8 sm:py-14">
        <VStack space="2xl" className="w-full flex-1">
          {/* Header — green accent bar, bold Midnight title, Brand Green underscore */}
          <VStack space="sm" className="w-full">
            <Box
              className="h-1 w-8 bg-decorative-accent"
              aria-hidden="true"
            />
            <h1 className="font-sans text-[length:clamp(28px,6vw,40px)] font-medium leading-tight tracking-tight text-nf-midnight">
              To do
              <span className="text-decorative-accent" aria-hidden="true">
                _
              </span>
            </h1>
            {contentState !== "loading" &&
              contentState !== "error" &&
              (activeCount > 0 || doneCount > 0) && (
                <Text size="sm" className="tabular-nums text-nf-midnight-50">
                  {activeCount} active · {doneCount} done
                </Text>
              )}
          </VStack>

          {/* New todo form */}
          <form
            onSubmit={handleCreate}
            className="w-full"
            aria-label="Create a new todo"
          >
            <FormControl isInvalid={inputInvalid} isDisabled={formDisabled}>
              <HStack space="sm" className="w-full items-start">
                <Box className="min-w-0 flex-1">
                  <Input
                    size="lg"
                    variant="outline"
                    isInvalid={inputInvalid}
                    isDisabled={formDisabled}
                    className={[
                      "rounded-[6px] border-nf-midnight/15 bg-white",
                      "data-[focus=true]:border-decorative-accent data-[focus=true]:ring-decorative-accent",
                      "data-[invalid=true]:border-error data-[invalid=true]:ring-error",
                      "data-[disabled=true]:bg-nf-midnight-10 data-[disabled=true]:opacity-100",
                    ].join(" ")}
                  >
                    <InputField
                      placeholder="What needs doing?"
                      value={draft}
                      onChange={(e) => handleDraftChange(e.target.value)}
                      aria-label="Todo description"
                      maxLength={120}
                      autoComplete="off"
                      className="text-nf-midnight placeholder:text-nf-midnight-50 disabled:text-nf-midnight/50"
                    />
                  </Input>
                  {validationError && (
                    <FormControlError className="mt-2">
                      <FormControlErrorIcon
                        as={AlertCircle}
                        className="text-error"
                      />
                      <FormControlErrorText className="text-error">
                        {validationError}
                      </FormControlErrorText>
                    </FormControlError>
                  )}
                </Box>
                <Button
                  type="submit"
                  size="lg"
                  action="primary"
                  isDisabled={formDisabled || !draft.trim()}
                  isLoading={isCreating}
                  aria-label="Add todo"
                  className={[
                    "min-w-[88px] shrink-0 rounded-[6px] bg-nf-green font-medium text-nf-midnight",
                    "hover:bg-nf-green-80 active:bg-[#00B383]",
                    "disabled:bg-nf-green-30 disabled:text-nf-midnight-50 disabled:opacity-100",
                  ].join(" ")}
                >
                  Add
                </Button>
              </HStack>
            </FormControl>
          </form>

          {/* Content area — exactly one state */}
          <Box
            className="min-h-[320px] w-full flex-1 sm:min-h-[360px]"
            aria-live="polite"
            aria-busy={contentState === "loading"}
          >
            {contentState === "loading" && (
              <LoadingState isCreating={isCreating} />
            )}
            {contentState === "empty" && <EmptyState />}
            {contentState === "error" && (
              <ErrorState
                onRetry={handleRetry}
                context={errorKind ?? "load"}
              />
            )}
            {contentState === "list" && (
              <TodoList
                todos={sortedTodos}
                isDisabled={formDisabled}
                onToggle={handleToggle}
                onDeleteRequest={handleDeleteRequest}
              />
            )}
          </Box>

          <TodoTweaksPanel tweaks={tweaks} onChange={setTweaks} />
        </VStack>
      </Box>

      <AlertDialog
        isOpen={Boolean(todoPendingDelete)}
        onClose={() => setTodoPendingDelete(null)}
        size="md"
        initialFocusRef={cancelButtonRef}
        finalFocusRef={deleteTriggerRef}
      >
        <AlertDialogBackdrop
          onClick={() => setTodoPendingDelete(null)}
          className="cursor-pointer !bg-nf-midnight-50/75"
        />
        <AlertDialogContent
          aria-labelledby="delete-todo-title"
          aria-describedby="delete-todo-description"
          className="!rounded-[20px] !border-0 !bg-white !shadow-[0_16px_48px_rgba(0,14,56,0.22)] overflow-hidden"
        >
          <AlertDialogHeader className="!items-start !px-8 !pt-8 !pb-0">
            <Heading
              id="delete-todo-title"
              size="lg"
              className="font-bold text-nf-midnight"
            >
              Delete this task?
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="!px-8 !pt-2 !pb-0">
            <Text id="delete-todo-description" className="text-base text-nf-midnight-50">
              {todoPendingDelete ? (
                <>
                  <Text
                    as="span"
                    className="font-medium text-nf-midnight-80"
                  >
                    &quot;{todoPendingDelete.description}&quot;
                  </Text>{" "}
                  will be permanently removed.
                </>
              ) : (
                "This task will be permanently removed."
              )}
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter className="!justify-end !gap-3 !px-8 !pb-8 !pt-8">
            <Button
              ref={cancelButtonRef}
              variant="outline"
              action="secondary"
              onClick={() => setTodoPendingDelete(null)}
              className="!rounded-[8px] !border !border-nf-grey-30 !bg-white !px-6 !font-bold !text-nf-midnight hover:!bg-nf-midnight-10 focus-visible:!ring-nf-purple"
            >
              Cancel
            </Button>
            <Button
              variant="solid"
              action="default"
              onClick={handleConfirmDelete}
              className="!rounded-[8px] !bg-nf-purple !px-6 !font-bold !text-white hover:!bg-nf-purple-80 active:!bg-nf-purple-80 focus-visible:!ring-nf-purple"
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes todo-fade-up {
              from { opacity: 0; transform: translateY(8px); }
              to { opacity: 1; transform: translateY(0); }
            }
            @keyframes todo-check-pop {
              0% { transform: scale(0.88); }
              60% { transform: scale(1.06); }
              100% { transform: scale(1); }
            }
            .todo-row-enter {
              animation: todo-fade-up 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
            }
            .todo-check-pop {
              animation: todo-check-pop 220ms cubic-bezier(0.16, 1, 0.3, 1);
            }
            @media (prefers-reduced-motion: reduce) {
              .todo-row-enter, .todo-check-pop { animation: none; }
            }
          `,
        }}
      />
    </Box>
  );
}
