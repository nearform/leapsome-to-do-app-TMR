"use client";

import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Icon, X } from "@/components/prototype-ui/icon";

/**
 * AlertDialog - Gluestack-compatible confirmation dialog
 *
 * Like Modal but designed for destructive/confirm actions that require
 * explicit user acknowledgment. The backdrop click does NOT close by default.
 * Supports keyboard: Escape to close, Tab / Shift+Tab focus trap, initial focus.
 *
 * @example
 * ```tsx
 * <AlertDialog isOpen={isOpen} onClose={() => setIsOpen(false)}>
 *   <AlertDialogBackdrop />
 *   <AlertDialogContent>
 *     <AlertDialogHeader>
 *       <Heading size="lg">Delete item?</Heading>
 *       <AlertDialogCloseButton />
 *     </AlertDialogHeader>
 *     <AlertDialogBody>
 *       <Text>This action cannot be undone.</Text>
 *     </AlertDialogBody>
 *     <AlertDialogFooter>
 *       <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
 *       <Button action="negative" onClick={handleDelete}>Delete</Button>
 *     </AlertDialogFooter>
 *   </AlertDialogContent>
 * </AlertDialog>
 * ```
 */

const alertDialogContentVariants = cva(
  "relative bg-bg-elevated rounded-lg shadow-lg overflow-hidden max-h-[90vh] flex flex-col",
  {
    variants: {
      size: {
        sm: "w-[320px]",
        md: "w-[420px]",
        lg: "w-[520px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

interface AlertDialogContextValue {
  isOpen: boolean;
  onClose: () => void;
  size?: "sm" | "md" | "lg" | null;
}

const AlertDialogContext = React.createContext<AlertDialogContextValue | null>(null);

function useAlertDialogContext() {
  const ctx = React.useContext(AlertDialogContext);
  if (!ctx) throw new Error("AlertDialog components must be used within an AlertDialog");
  return ctx;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  ).filter(
    (el) =>
      !el.hasAttribute("disabled") &&
      el.getAttribute("aria-hidden") !== "true" &&
      el.tabIndex !== -1
  );
}

export interface AlertDialogProps {
  children: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
  size?: "sm" | "md" | "lg";
  /** Optional element to focus when the dialog opens (defaults to first focusable) */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Optional element to restore focus to when the dialog closes */
  finalFocusRef?: React.RefObject<HTMLElement | null> | React.MutableRefObject<HTMLElement | null>;
}

export const AlertDialog = ({
  children,
  isOpen,
  onClose,
  size = "md",
  initialFocusRef,
  finalFocusRef,
}: AlertDialogProps) => {
  const [mounted, setMounted] = React.useState(false);
  const [closing, setClosing] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const previousActiveElement = React.useRef<HTMLElement | null>(null);

  // Handle open/close lifecycle with animation
  React.useEffect(() => {
    if (isOpen) {
      setMounted(true);
    } else if (mounted) {
      setClosing(true);
      const timer = setTimeout(() => {
        setMounted(false);
        setClosing(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Escape to close + Tab focus trap
  React.useEffect(() => {
    if (!isOpen || !mounted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key !== "Tab" || !containerRef.current) return;

      const focusable = getFocusableElements(containerRef.current);
      if (focusable.length === 0) {
        e.preventDefault();
        containerRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (active === first || !containerRef.current.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !containerRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, mounted, onClose]);

  // Move focus into dialog on open; restore on close
  React.useEffect(() => {
    if (isOpen && mounted) {
      previousActiveElement.current = document.activeElement as HTMLElement | null;

      const frame = requestAnimationFrame(() => {
        if (initialFocusRef?.current) {
          initialFocusRef.current.focus();
          return;
        }

        const focusable = containerRef.current
          ? getFocusableElements(containerRef.current)
          : [];
        if (focusable.length > 0) {
          focusable[0].focus();
        } else {
          containerRef.current?.focus();
        }
      });

      return () => cancelAnimationFrame(frame);
    }

    if (!isOpen) {
      const restoreTarget =
        finalFocusRef?.current ?? previousActiveElement.current;
      restoreTarget?.focus();
      previousActiveElement.current = null;
    }
  }, [isOpen, mounted, initialFocusRef, finalFocusRef]);

  React.useEffect(() => {
    if (mounted) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <AlertDialogContext.Provider value={{ isOpen: !closing, onClose, size }}>
      <div
        ref={containerRef}
        className="fixed inset-0 z-50 flex items-center justify-center outline-none"
        role="alertdialog"
        aria-modal="true"
        tabIndex={-1}
      >
        {children}
      </div>
    </AlertDialogContext.Provider>
  );
};

export interface AlertDialogBackdropProps extends React.HTMLAttributes<HTMLDivElement> {}

export const AlertDialogBackdrop = ({ className, ...props }: AlertDialogBackdropProps) => {
  const { isOpen } = useAlertDialogContext();
  return (
    <div
      className={cn(
        "absolute inset-0 bg-black/50",
        isOpen
          ? "animate-in fade-in duration-200"
          : "animate-out fade-out duration-200",
        className
      )}
      {...props}
    />
  );
};

export interface AlertDialogContentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertDialogContentVariants> {}

export const AlertDialogContent = ({ children, className, size, ...props }: AlertDialogContentProps) => {
  const ctx = useAlertDialogContext();
  const resolvedSize = size ?? ctx.size;

  return (
    <div
      className={cn(
        alertDialogContentVariants({ size: resolvedSize }),
        ctx.isOpen
          ? "animate-in zoom-in-95 fade-in duration-200 z-10"
          : "animate-out zoom-out-95 fade-out duration-200 z-10",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export interface AlertDialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export const AlertDialogHeader = ({ children, className, ...props }: AlertDialogHeaderProps) => (
  <div className={cn("flex items-center justify-between px-6 pt-6 pb-2", className)} {...props}>
    {children}
  </div>
);

export interface AlertDialogBodyProps extends React.HTMLAttributes<HTMLDivElement> {}

export const AlertDialogBody = ({ children, className, ...props }: AlertDialogBodyProps) => (
  <div className={cn("px-6 py-2 flex-1 overflow-y-auto", className)} {...props}>
    {children}
  </div>
);

export interface AlertDialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const AlertDialogFooter = ({ children, className, ...props }: AlertDialogFooterProps) => (
  <div className={cn("flex items-center justify-end gap-3 px-6 pb-6 pt-4", className)} {...props}>
    {children}
  </div>
);

export interface AlertDialogCloseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export const AlertDialogCloseButton = React.forwardRef<HTMLButtonElement, AlertDialogCloseButtonProps>(
  ({ className, ...props }, ref) => {
    const { onClose } = useAlertDialogContext();
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClose}
        className={cn(
          "rounded-full p-1 text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4",
          className
        )}
        aria-label="Close"
        {...props}
      >
        <Icon as={X} size="sm" />
      </button>
    );
  }
);
AlertDialogCloseButton.displayName = "AlertDialogCloseButton";

export { alertDialogContentVariants };
