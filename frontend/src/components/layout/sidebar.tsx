"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Link2,
  Plus,
  Sparkles,
  LogOut,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AuthUser } from "@/features/auth/auth.types";
import { BrandLogo } from "@/components/brand-logo";

export function Sidebar({
  user,
  onCreate,
  onLogout,
  loggingOut,
  onUpgrade,
}: {
  user: AuthUser | null;
  onCreate: () => void;
  onLogout: () => void;
  loggingOut: boolean;
  onUpgrade: () => void;
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col overflow-y-auto border-r border-border/70 bg-card px-5 py-6 lg:flex">
      <BrandLogo className="mb-8 px-3" />
      <div className="mb-5 flex shrink-0 items-center gap-3 rounded-2xl border border-border/70 p-3">
        <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
          {user?.name?.slice(0, 1).toUpperCase() || "Y"}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">Personal workspace</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {user?.isPro ? "Pro account" : "Free plan · 5 URLs"}
          </p>
        </div>
      </div>
      <p className="mb-3 px-3 text-[10px] font-semibold tracking-[1.5px] text-muted-foreground">
        WORKSPACE
      </p>
      <nav aria-label="Dashboard navigation" className="space-y-2">
        <Link
          href="/dashboard"
          aria-current="page"
          className="flex h-11 items-center gap-3 rounded-xl bg-primary/10 px-3 text-sm font-medium text-primary dark:text-blue-400"
        >
          <LayoutDashboard size={18} />
          Overview
        </Link>
        <a
          href="#links"
          className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Link2 size={18} />
          My links
        </a>
        <button
          onClick={onCreate}
          className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Plus size={18} />
          Create a link
        </button>
      </nav>
      <div className="mt-auto shrink-0 rounded-[22px] bg-[#f2f6fd] p-5 dark:bg-[#1b293f] [@media(max-height:820px)]:hidden">
        <span className="mb-4 grid size-9 place-items-center rounded-xl bg-card text-primary">
          <Sparkles size={18} />
        </span>
        <h2 className="text-sm font-semibold">
          Small links.
          <br />
          Bigger possibilities.
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Your next connection is only a link away.
        </p>
        <Button
          onClick={user?.isPro ? onCreate : onUpgrade}
          className="mt-4 h-9 w-full rounded-full text-xs"
        >
          {user?.isPro ? "Make a short link" : "Upgrade to Pro"}
        </Button>
      </div>
      <div className="sticky bottom-0 mt-auto shrink-0 bg-card pt-5">
        <div className="mb-4 border-t border-border/70" />
        <Button
          type="button"
          variant="ghost"
          onClick={onLogout}
          disabled={loggingOut}
          className="h-12 w-full cursor-pointer justify-start gap-3 rounded-2xl bg-muted/60 px-4 text-sm font-medium text-foreground hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950/30 dark:hover:text-red-300"
        >
          {loggingOut ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <LogOut size={17} />
          )}
          {loggingOut ? "Logging out…" : "Log out"}
        </Button>
        <p className="mt-4 flex items-center gap-1.5 px-3 text-[10px] text-muted-foreground [@media(max-height:600px)]:hidden">
          <ShieldCheck size={12} />A simpler home for your links.
        </p>
      </div>
    </aside>
  );
}
