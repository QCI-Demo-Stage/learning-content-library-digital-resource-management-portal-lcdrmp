interface PlaceholderPageProps {
  title: string
  description: string
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <section className="page-hero" aria-labelledby="page-title">
      <p className="page-hero__brand">HEDCSP</p>
      <h1 id="page-title" className="page-hero__title">
        {title}
      </h1>
      <p className="page-hero__lead">{description}</p>
    </section>
  )
}
