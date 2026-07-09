"use client";

import { useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ConfirmActionDialogProps {
  trigger: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
  open?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  confirmDisabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirm: () => Promise<void> | void;
}

export function ConfirmActionDialog({
  trigger,
  title,
  description,
  children,
  open: controlledOpen,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  loading,
  confirmDisabled = false,
  onOpenChange,
  onConfirm
}: ConfirmActionDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [internalLoading, setInternalLoading] = useState(false);
  const isLoading = loading || internalLoading;
  const open = controlledOpen ?? uncontrolledOpen;

  function setOpen(nextOpen: boolean) {
    if (controlledOpen === undefined) setUncontrolledOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  async function handleConfirm() {
    try {
      setInternalLoading(true);
      await onConfirm();
      setOpen(false);
    } finally {
      setInternalLoading(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out" />
        <Dialog.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border bg-card p-6 shadow-elevated outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=open]:zoom-in-95"
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", destructive ? "bg-red-50 text-red-600" : "bg-primary/10 text-primary")}>
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <Dialog.Title className="text-xl font-bold text-foreground">{title}</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm leading-6 text-muted-foreground">{description}</Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" className="shrink-0 rounded-xl">
                <X className="h-4 w-4" />
              </Button>
            </Dialog.Close>
          </div>

          {children ? <div className="mt-5">{children}</div> : null}

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Dialog.Close asChild>
              <Button variant="outline" className="rounded-xl">{cancelLabel}</Button>
            </Dialog.Close>
            <Button variant={destructive ? "destructive" : "default"} className="rounded-xl" disabled={isLoading || confirmDisabled} onClick={() => void handleConfirm()}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isLoading ? "Working..." : confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
