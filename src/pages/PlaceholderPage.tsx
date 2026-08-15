import './PlaceholderPage.css';

export interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps): React.JSX.Element {
  return (
    <div className="container placeholder-page">
      <h1 className="placeholder-page__title">{title}</h1>
      <p className="placeholder-page__lead">{description}</p>
    </div>
  );
}
