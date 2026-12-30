import type { HTMLAttributes } from "react";

export type SiteContainerProps = HTMLAttributes<HTMLDivElement>;

export function SiteContainer({
  className = "",
  ...props
}: SiteContainerProps) {
  return (
    <div
      className={`mx-auto w-full max-w-[96rem] px-4 sm:px-6 lg:px-8 ${className}`}
      {...props}
    />
  );
}
