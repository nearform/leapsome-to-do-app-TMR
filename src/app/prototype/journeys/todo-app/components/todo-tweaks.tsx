"use client";

import { useState } from "react";
import {
  Box,
  Button,
  ChevronDown,
  ChevronUp,
  HStack,
  Icon,
  Text,
  VStack,
} from "@/components/prototype-ui";
import type { TodoTweaks } from "@/lib/types/todo";

interface TodoTweaksProps {
  tweaks: TodoTweaks;
  onChange: (next: TodoTweaks) => void;
}

/**
 * Designer-facing controls for simulated network behaviour (FR-5, FR-7).
 * Delay 0.5–3s; error rate 0–100%.
 */
export function TodoTweaksPanel({ tweaks, onChange }: TodoTweaksProps) {
  const [isOpen, setIsOpen] = useState(false);
  const delaySeconds = tweaks.delayMs / 1000;
  const errorPercent = Math.round(tweaks.errorRate * 100);

  return (
    <Box className="rounded-[8px] border border-nf-midnight/10 bg-white">
      <Button
        variant="link"
        action="secondary"
        size="sm"
        className="h-auto w-full justify-between px-3 py-2.5 text-nf-midnight-50 no-underline hover:no-underline"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
      >
        <Text size="sm" className="font-medium text-nf-midnight-50">
          Tweaks
        </Text>
        <Icon as={isOpen ? ChevronUp : ChevronDown} size="sm" />
      </Button>

      {isOpen && (
        <VStack space="md" className="border-t border-nf-midnight/10 px-3 py-3">
          <VStack space="xs" className="w-full">
            <HStack className="w-full items-center justify-between">
              <Text size="sm" className="text-nf-midnight">
                Load / save delay
              </Text>
              <Text size="sm" className="tabular-nums text-nf-midnight-50">
                {delaySeconds.toFixed(1)}s
              </Text>
            </HStack>
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.1}
              value={delaySeconds}
              onChange={(e) =>
                onChange({
                  ...tweaks,
                  delayMs: Math.round(Number(e.target.value) * 1000),
                })
              }
              className="w-full accent-nf-green"
              aria-label="Load and save delay in seconds"
            />
            <Text size="xs" className="text-nf-midnight-50">
              0.5s – 3s
            </Text>
          </VStack>

          <VStack space="xs" className="w-full">
            <HStack className="w-full items-center justify-between">
              <Text size="sm" className="text-nf-midnight">
                Load error rate
              </Text>
              <Text size="sm" className="tabular-nums text-nf-midnight-50">
                {errorPercent}%
              </Text>
            </HStack>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={errorPercent}
              onChange={(e) =>
                onChange({
                  ...tweaks,
                  errorRate: Number(e.target.value) / 100,
                })
              }
              className="w-full accent-nf-green"
              aria-label="Load error rate percent"
            />
            <Text size="xs" className="text-nf-midnight-50">
              Load/Retry random fail · Create fails if text contains
              &quot;error&quot;
            </Text>
          </VStack>
        </VStack>
      )}
    </Box>
  );
}
