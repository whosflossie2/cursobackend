export function Loader({ label = 'Cargando…' }) {
  return <div className="py-20 text-center text-sm text-muted">{label}</div>;
}

export function EmptyState({ title = 'No hay resultados', hint }) {
  return (
    <div className="py-20 text-center">
      <p className="font-display text-xl">{title}</p>
      {hint && <p className="text-sm text-muted mt-2">{hint}</p>}
    </div>
  );
}

export function ErrorState({ message = 'Algo salió mal. Intentá de nuevo.' }) {
  return (
    <div className="py-20 text-center">
      <p className="text-sm text-accent">{message}</p>
    </div>
  );
}
