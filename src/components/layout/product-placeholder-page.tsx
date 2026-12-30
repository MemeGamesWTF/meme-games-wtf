
type ProductPlaceholderPageProps = {
  title: string;
  status: string;
  children: React.ReactNode;
};

export function ProductPlaceholderPage({
  title,
  status,
  children,
}: ProductPlaceholderPageProps) {
  return (
    <section className="premium-panel relative flex min-h-[28rem] items-center justify-center overflow-hidden rounded-[var(--radius-feature)] px-6 py-16 text-center sm:px-10 sm:py-20">
              <div
                className="hero-art-grid absolute inset-0 opacity-35"
                aria-hidden="true"
              />
              <div className="relative mx-auto max-w-2xl">
                <p className="type-label text-accent-purple">
                  {status}
                </p>
                <h1 className="type-page-heading mt-4 text-foreground">
                  {title}
                </h1>
                <div className="mt-6 text-lg font-semibold leading-8 text-foreground-muted sm:text-xl">
                  {children}
                </div>
              </div>
    </section>
  );
}
