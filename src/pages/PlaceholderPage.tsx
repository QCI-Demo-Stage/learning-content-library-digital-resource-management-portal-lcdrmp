export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  const headingId = `${title.toLowerCase().replace(/\s+/g, '-')}-heading`;

  return (
    <div className="container stack">
      <section className="page-intro" aria-labelledby={headingId}>
        <h1 id={headingId}>{title}</h1>
        <p>{description}</p>
      </section>
    </div>
  );
}
