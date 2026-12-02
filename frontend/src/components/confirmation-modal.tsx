"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ConfirmationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  pendingLabel?: string;
  pending?: boolean;
  error?: string;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmationModal({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  pendingLabel = "Please wait…",
  pending = false,
  error,
  onConfirm,
}: ConfirmationModalProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!pending) onOpenChange(value);
      }}
    >
      <DialogContent
        role="alertdialog"
        className="w-[calc(100%-2rem)]! max-w-[420px]! gap-0! overflow-hidden rounded-[28px]! border border-border bg-card p-0! text-card-foreground shadow-[0_24px_100px_rgba(0,0,0,0.24)]"
        overlayClassName="bg-slate-950/50! backdrop-blur-sm! dark:bg-black/65!"
        showCloseButton={false}
        aria-busy={pending}
      >
        <DialogHeader className="items-center gap-0 px-6 pt-8 pb-6 text-center sm:px-8">
          <span className="mb-5 grid size-16 place-items-center rounded-[22px] bg-blue-50 text-blue-600 ring-1 ring-blue-100 dark:bg-blue-950/50 dark:text-blue-300 dark:ring-blue-900">
            <LogOut size={27} strokeWidth={1.8} />
          </span>
          <DialogTitle className="text-[23px] font-semibold leading-tight tracking-[-0.6px]">
            {title}
          </DialogTitle>
          <DialogDescription className="mt-3 max-w-[320px] text-sm leading-6 text-muted-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p
            role="alert"
            className="mx-6 mb-5 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm leading-relaxed text-destructive sm:mx-8"
          >
            {error}
          </p>
        )}
        <div className="grid grid-cols-1 gap-3 border-t border-border/60 bg-muted/30 p-5 sm:grid-cols-2 sm:px-8 sm:py-6">
          <Button
            autoFocus
            type="button"
            variant="outline"
            className="h-12 w-full cursor-pointer rounded-full border-border bg-card px-4 text-sm font-medium hover:bg-muted"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="h-12 w-full cursor-pointer gap-2 rounded-full bg-blue-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-65 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-500"
            disabled={pending}
            onClick={() => void onConfirm()}
          >
            {pending && <LoaderCircle className="size-4 animate-spin" />}
            {pending ? pendingLabel : confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
