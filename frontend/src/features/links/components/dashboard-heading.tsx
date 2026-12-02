"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardHeading({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="mb-1.5 text-sm text-muted-foreground">
          Your personal workspace
        </p>
        <h1 className="text-[28px] font-semibold tracking-[-1.2px] sm:text-[32px]">
          A little link. A lot of possibility
          <span className="text-primary">.</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create, share, and keep your connections in one place.
        </p>
      </div>
      <Button onClick={onCreate} className="h-11 gap-2 rounded-full px-5">
        <Plus size={17} />
        New link
      </Button>
    </div>
  );
}
