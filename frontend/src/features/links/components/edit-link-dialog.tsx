"use client";
import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authErrorMessage } from "@/features/auth/auth.api";
import { updateLink } from "../links.api";
import { linkSchema, type LinkInput } from "../links.schema";
import type { ShortLink } from "../links.types";

export function EditLinkDialog({
  link,
  onClose,
  onSave,
}: {
  link: ShortLink;
  onClose: () => void;
  onSave: (link: ShortLink) => void;
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LinkInput>({
    resolver: zodResolver(linkSchema),
    defaultValues: { originalUrl: link.originalUrl },
  });
  const [error, setError] = useState("");
  async function submit(data: LinkInput) {
    setError("");
    try {
      onSave(await updateLink(link.shortCode, data.originalUrl));
      toast.success("Destination updated. Your short link stays the same.");
      onClose();
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        router.replace("/login?next=/dashboard");
        return;
      }
      setError(authErrorMessage(err));
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
    >
      <DialogContent
        className="rounded-3xl p-7 sm:max-w-lg"
        showCloseButton={!isSubmitting}
      >
        <DialogHeader>
          <DialogTitle className="text-xl">
            A new destination. Same little link.
          </DialogTitle>
          <DialogDescription>
            Update where /{link.shortCode} takes people.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(submit)}
          noValidate
          className="mt-3 space-y-5"
        >
          <div className="space-y-2">
            <Label htmlFor="edit-url">Destination URL</Label>
            <Input
              id="edit-url"
              className="h-12 rounded-xl"
              {...register("originalUrl")}
              aria-invalid={!!errors.originalUrl}
              aria-describedby="edit-url-error"
              disabled={isSubmitting}
            />
            {errors.originalUrl && (
              <p
                id="edit-url-error"
                className="text-sm text-destructive"
                role="alert"
              >
                {errors.originalUrl.message}
              </p>
            )}
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-full px-5"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-11 rounded-full px-5"
              disabled={isSubmitting}
            >
              {isSubmitting && <LoaderCircle className="animate-spin" />}Save
              changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
