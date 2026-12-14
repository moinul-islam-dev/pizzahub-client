export default function DashboardLoading() {
  return (
    <section
      className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6"
      aria-label="Loading dashboard"
    >
      <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-secondary border-t-primary" />
      <p className="mt-4 text-muted-foreground">Checking your session…</p>
    </section>
  );
}
