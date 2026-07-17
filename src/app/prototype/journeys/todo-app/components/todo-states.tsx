"use client";

import {
  Box,
  Button,
  Center,
  Check,
  Heading,
  Icon,
  Skeleton,
  Text,
  VStack,
} from "@/components/prototype-ui";

export function LoadingState({ isCreating }: { isCreating: boolean }) {
  return (
    <VStack
      space="md"
      className="w-full"
      role="status"
      aria-label={isCreating ? "Saving your todo" : "Loading your todos"}
    >
      <Text size="sm" className="px-0.5 font-medium text-nf-midnight">
        {isCreating ? "Saving your todo…" : "Loading your todos…"}
      </Text>
      <VStack space="sm" className="w-full">
        {[0, 1, 2].map((i) => (
          <Box
            key={i}
            className="flex flex-row items-center gap-3 rounded-[8px] border border-nf-midnight/10 bg-white px-4 py-4"
          >
            <Skeleton
              variant="sharp"
              className="h-6 w-6 shrink-0 rounded-[4px] bg-nf-midnight-10"
            />
            <VStack space="xs" className="min-w-0 flex-1">
              <Skeleton
                variant="sharp"
                className="h-4 w-[72%] rounded-[4px] bg-nf-midnight-10"
              />
              <Skeleton
                variant="sharp"
                className="h-3 w-[40%] rounded-[4px] bg-nf-midnight-10"
              />
            </VStack>
            <Skeleton
              variant="sharp"
              className="h-5 w-5 shrink-0 rounded-[4px] bg-nf-midnight-10"
            />
          </Box>
        ))}
      </VStack>
    </VStack>
  );
}

export function EmptyState() {
  return (
    <Center className="min-h-[320px] w-full rounded-[12px] border border-dashed border-nf-midnight/15 bg-white px-6 py-14 sm:min-h-[360px]">
      <VStack space="md" className="max-w-xs items-center text-center">
        <Box className="flex h-12 w-12 items-center justify-center rounded-[8px] bg-nf-green-10">
          <Box className="flex h-7 w-7 items-center justify-center rounded-[4px] border-2 border-decorative-accent">
            <Icon as={Check} size="sm" className="text-decorative-accent" />
          </Box>
        </Box>
        <VStack space="xs" className="items-center">
          <Heading size="lg" className="font-bold text-nf-midnight">
            All clear
          </Heading>
          <Text className="text-nf-midnight-50">
            No tasks yet. Add your first one above to get started.
          </Text>
        </VStack>
      </VStack>
    </Center>
  );
}

export function ErrorState({
  onRetry,
  context = "load",
}: {
  onRetry: () => void;
  context?: "load" | "create";
}) {
  return (
    <Center className="min-h-[320px] w-full rounded-[12px] border border-nf-midnight/10 bg-white px-6 py-14 sm:min-h-[360px] sm:py-16">
      <VStack space="lg" className="max-w-sm items-center text-center">
        <Box
          className="flex h-14 w-14 items-center justify-center rounded-full bg-error-bg"
          aria-hidden="true"
        >
          <Text className="text-2xl font-bold leading-none text-error">!</Text>
        </Box>
        <VStack space="sm" className="items-center">
          <Heading size="lg" className="font-bold text-nf-midnight">
            Something went wrong
          </Heading>
          <Text className="text-nf-midnight-50">
            {context === "create"
              ? "We couldn't save your todo. This is a simulated failure — edit the description or try again."
              : "We couldn't reach your tasks. This is a simulated failure — try again."}
          </Text>
        </VStack>
        <Button
          variant="outline"
          action="secondary"
          onClick={onRetry}
          className="!rounded-[4px] !border-2 !border-nf-midnight !bg-white !px-6 !font-medium !text-nf-midnight hover:!bg-nf-midnight-10"
        >
          Retry
        </Button>
      </VStack>
    </Center>
  );
}
