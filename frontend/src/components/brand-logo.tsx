import Link from "next/link";
import { Link2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/dashboard"
      aria-label="Shortly home"
      className={cn(
        "inline-flex min-w-0 shrink-0 items-center gap-2.5 font-bold tracking-[-1.2px] text-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "grid shrink-0 place-items-center bg-[#0866ff] text-white dark:bg-[#0866ff] dark:text-white",
          compact ? "size-8 rounded-xl" : "size-10 rounded-[14px]",
        )}
      >
        <Link2
          size={compact ? 20 : 24}
          strokeWidth={2.5}
          className="shrink-0 fill-none stroke-white text-white"
          aria-hidden="true"
        />
      </span>
      <span className={compact ? "text-xl" : "text-[27px]"}>
        shortly<span className="text-[#0866ff] dark:text-[#6ea8ff]">.</span>
      </span>
    </Link>
  );
}
