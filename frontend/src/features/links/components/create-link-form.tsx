"use client";

import { useState, type RefObject } from "react";
import {
  Check,
  Copy,
  Globe2,
  Link2,
  LoaderCircle,
  Plus,
  X,
  Sparkles,
} from "lucide-react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authErrorMessage } from "@/features/auth/auth.api";
import { useAuthError } from "@/features/auth/hooks/use-auth-error";
import { createLink } from "../links.api";
import { publicLink } from "../links.utils";
import { linkSchema, type LinkInput } from "../links.schema";
import type { ShortLink } from "../links.types";

interface CreateLinkFormProps {
  disabled: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onCreated: (link: ShortLink) => void;
  onPendingChange: (pending: boolean) => void;
  onCopy: (link: ShortLink) => Promise<void>;
  limitReached: boolean;
  onLimitReached: () => void;
}

export function CreateLinkForm({
  disabled,
  inputRef,
  onCreated,
  onPendingChange,
  onCopy,
  limitReached,
  onLimitReached,
}: CreateLinkFormProps) {
  const [created, setCreated] = useState<ShortLink | null>(null);
  const handleAuthError = useAuthError();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LinkInput>({
    resolver: zodResolver(linkSchema),
    defaultValues: { originalUrl: "" },
  });
  const { ref: registerUrl, ...urlField } = register("originalUrl");

  async function submit(data: LinkInput) {
    onPendingChange(true);
    try {
      const link = await createLink(data.originalUrl);
      onCreated(link);
      setCreated(link);
      reset();
      toast.success("Your short link is ready to share.");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 402) {
        onLimitReached();
        return;
      }
      if (!handleAuthError(error)) {
        const message = authErrorMessage(error);
        setError("root", { message });
        toast.error(message);
      }
    } finally {
      onPendingChange(false);
    }
  }
  return (
    <section
      aria-labelledby="create-heading"
      className="relative min-w-0 overflow-hidden rounded-[26px] border border-border/60 bg-card p-5 sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-8 hidden size-60 rounded-full border-[35px] border-primary/5 sm:block"
      />
      <div className="relative">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Link2 size={23} />
          </span>
          <div className="min-w-0">
            <h2
              id="create-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Big ideas deserve shorter links.
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Paste a long URL. Make it a little more shareable.
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit(submit)} noValidate>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Label htmlFor="original-url" className="sr-only">
                Destination URL
              </Label>
              <Globe2 className="pointer-events-none absolute top-[17px] left-4 z-10 size-[18px] text-muted-foreground" />
              <Input
                id="original-url"
                type="url"
                placeholder="https://your-next-big-idea.com/a-very-long-link"
                className="h-[52px] rounded-2xl border-transparent bg-muted/60 pl-11 pr-4 text-sm focus-visible:border-primary"
                {...urlField}
                ref={(element) => {
                  registerUrl(element);
                  inputRef.current = element;
                }}
                disabled={isSubmitting || disabled || limitReached}
                aria-invalid={!!errors.originalUrl}
                aria-describedby={errors.originalUrl ? "url-error" : undefined}
              />
            </div>
            <Button
              type={limitReached ? "button" : "submit"}
              onClick={limitReached ? onLimitReached : undefined}
              disabled={isSubmitting || disabled}
              className="min-h-[52px] w-full min-w-0 gap-2 rounded-full px-4 py-3 whitespace-normal sm:h-[52px] sm:w-auto sm:px-7 sm:py-0 sm:whitespace-nowrap"
            >
              {isSubmitting ? (
                <LoaderCircle className="animate-spin" />
              ) : limitReached ? (
                <Sparkles size={18} />
              ) : (
                <Plus size={18} />
              )}
              {isSubmitting
                ? "Shortening…"
                : limitReached
                  ? "Upgrade to create more"
                  : "Shorten link"}
            </Button>
          </div>
          {errors.originalUrl && (
            <p
              id="url-error"
              role="alert"
              className="mt-2 text-sm text-destructive"
            >
              {errors.originalUrl.message}
            </p>
          )}
          {errors.root && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {errors.root.message}
            </p>
          )}
        </form>
        {created && (
          <div
            role="status"
            className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950/30"
          >
            <Check className="size-4 text-primary" />
            <a
              href={publicLink(created.shortCode)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 truncate text-sm font-medium text-blue-600 underline-offset-4 hover:underline dark:text-blue-300"
            >
              {publicLink(created.shortCode)}
            </a>
            <Button
              size="sm"
              variant="outline"
              onClick={() => void onCopy(created)}
              className="rounded-full px-3"
            >
              <Copy size={14} />
              Copy
            </Button>
            <button
              onClick={() => setCreated(null)}
              aria-label="Dismiss created link"
              className="rounded-lg p-1 text-muted-foreground hover:text-foreground"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
