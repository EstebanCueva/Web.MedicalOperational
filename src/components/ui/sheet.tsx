"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

export function SheetContent({ children, className, title }: { children?: React.ReactNode; className?: string; title?: string }) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/30 backdrop-blur-[1px] data-[state=open]:animate-in data-[state=closed]:animate-out" />
      <Dialog.Content
        className={cn(
          "fixed right-0 top-0 z-50 h-full w-full max-w-[440px] border-l border-border bg-card p-6 shadow-elevated data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-right",
          className
        )}
      >
        <div className="mb-6 flex items-center justify-between">
          {title ? <Dialog.Title className="text-xl font-bold">{title}</Dialog.Title> : <Dialog.Title className="sr-only">Panel</Dialog.Title>}
          <Dialog.Close asChild>
            <Button variant="ghost" size="icon"><X className="h-5 w-5" /></Button>
          </Dialog.Close>
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
