import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Badge({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "c-radius-pill inline-flex items-center border border-c-border px-2.5 py-0.5 text-xs font-medium text-c-muted",
        className,
      )}
      {...props}
    />
  );
}
