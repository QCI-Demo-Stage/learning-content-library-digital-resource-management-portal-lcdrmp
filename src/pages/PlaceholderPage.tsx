import { Link } from 'react-router-dom';
import './PlaceholderPage.css';

interface PlaceholderPageProps {
  title: string;
  description: string;
}

/**
 * Shared placeholder for routes not yet implemented in later stories.
 */
export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <article className="placeholder-page">
      <h1>{title}</h1>
      <p>{description}</p>
      <p>
        <Link to="/">Return to home</Link>
      </p>
    </article>
  );
}
