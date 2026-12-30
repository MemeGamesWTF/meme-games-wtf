import type { HTMLAttributes, ReactNode } from "react";

export type PageShellProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> & {
  sidebar: ReactNode;
  children: ReactNode;
  rightRail?: ReactNode;
};

export function PageShell({
  sidebar,
  children,
  rightRail,
  className = "",
  ...props
}: PageShellProps) {
  const desktopColumns = rightRail
    ? "xl:grid-cols-[16rem_minmax(0,1fr)_18rem]"
    : "xl:grid-cols-[16rem_minmax(0,1fr)]";

  return (
    <div
      className={`grid grid-cols-1 gap-4 ${desktopColumns} ${className}`}
      {...props}
    >
      <aside className="hidden min-w-0 xl:block">{sidebar}</aside>
      <main className="min-w-0">{children}</main>
      {rightRail ? (
        <aside className="hidden min-w-0 xl:block">{rightRail}</aside>
      ) : null}
    </div>
  );
}
