import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-5 py-32 text-center">
      <h1 className="font-display text-4xl mb-4">404</h1>
      <p className="text-sm text-muted mb-8">No encontramos esta página.</p>
      <Link to="/" className="text-xs uppercase tracking-wide link-underline">
        Volver al inicio
      </Link>
    </div>
  );
}
