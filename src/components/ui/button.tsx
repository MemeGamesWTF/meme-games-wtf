import Link from "next/link";
import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ComponentProps,
} from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "border border-white/15 bg-[linear-gradient(135deg,#b84dff_0%,#8b3dff_48%,#6d28f7_100%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_24px_rgba(139,61,255,0.28)]",
  secondary:
    "border border-primary/20 bg-[linear-gradient(180deg,var(--surface-elevated),var(--surface))] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]",
  outline:
    "border border-primary/30 bg-surface/45 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]",
  ghost:
    "border border-transparent bg-transparent text-foreground-muted",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-[42px] px-5 text-base",
  lg: "h-12 px-6 text-base",
};

function getButtonStyles(
  variant: ButtonVariant,
  size: ButtonSize,
  className: string,
) {
  return `app-button inline-flex items-center justify-center rounded-[var(--radius-button)] font-semibold transition-[filter,background-color,border-color,box-shadow,transform] duration-[var(--motion-standard)] [transition-timing-function:var(--ease-premium)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none motion-reduce:transition-none ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className = "",
    variant = "primary",
    size = "md",
    type = "button",
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      data-variant={variant}
      className={`${getButtonStyles(variant, size, className)} disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45`}
      {...props}
    />
  );
});

export type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function ButtonLink({
  className = "",
  variant = "primary",
  size = "md",
  ...props
}: ButtonLinkProps) {
  return <Link data-variant={variant} className={getButtonStyles(variant, size, className)} {...props} />;
}
