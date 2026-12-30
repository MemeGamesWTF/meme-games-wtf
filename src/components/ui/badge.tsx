import type { HTMLAttributes } from "react";

type BadgeVariant = "default" | "purple" | "cyan" | "lime" | "pink";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const variantStyles: Record<BadgeVariant, string> = {
  default: "border-border bg-surface-elevated/90 text-foreground-muted",
  purple:
    "border-accent-purple/40 bg-accent-purple/15 text-accent-purple shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  cyan: "border-accent-cyan/40 bg-accent-cyan/15 text-accent-cyan shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  lime: "border-accent-lime/40 bg-accent-lime/15 text-accent-lime shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  pink: "border-accent-pink/40 bg-accent-pink/15 text-accent-pink shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
};

export function Badge({
  className = "",
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex min-h-6 items-center rounded-[var(--radius-pill)] border px-3 py-1 text-xs font-semibold leading-none  transition-[background-color,border-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
}
