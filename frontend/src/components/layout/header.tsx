"use client";

import { LogOut, LoaderCircle } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import type { AuthUser } from "@/features/auth/auth.types";

export function Header({
  user,
  onLogout,
  loggingOut,
}: {
  user: AuthUser | null;
  onLogout: () => void;
  loggingOut: boolean;
}) {
  return (
    <header className="flex h-20 w-full min-w-0 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card/80 px-4 sm:h-[88px] sm:gap-4 sm:px-8 xl:px-10">
      <div className="hidden items-center gap-2.5 text-sm lg:flex">
        <span className="text-muted-foreground">Workspace</span>
        <span className="text-border">/</span>
        <span className="font-medium">Overview</span>
      </div>
      <BrandLogo compact className="lg:hidden" />
      <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-5">
        <ThemeToggle />
        <span className="hidden h-7 w-px bg-border sm:block" />
        <div className="hidden min-w-0 items-center gap-2.5 min-[420px]:flex">
          <div className="hidden max-w-36 text-right sm:block">
            <p className="truncate text-sm font-medium">
              {user?.name || "Your workspace"}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {user?.isPro ? "Pro account" : "Personal account"}
            </p>
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-full border-4 border-card bg-[#e8efff] text-sm font-semibold text-[#3363c4] ring-1 ring-border dark:bg-[#243758] dark:text-blue-300">
            {user?.name?.slice(0, 1).toUpperCase() || "Y"}
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          className="size-10 shrink-0 gap-2 rounded-full p-0 text-muted-foreground hover:text-red-600 min-[540px]:w-auto min-[540px]:px-3 lg:hidden dark:hover:text-red-300"
          onClick={onLogout}
          disabled={loggingOut}
          aria-label="Log out"
        >
          {loggingOut ? <LoaderCircle className="animate-spin" /> : <LogOut />}
          <span className="hidden min-[540px]:inline">Log out</span>
        </Button>
      </div>
    </header>
  );
}
