import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { planesSuscripcionApi } from '../api/resources';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/format';
import { Loader, EmptyState, ErrorState } from '../components/State';

const FRECUENCIA_LABEL = {
  semanal: 'Cada semana',
  quincenal: 'Cada 15 días',
  mensual: 'Cada mes',
};

export default function Suscripciones() {
  const [planes, setPlanes] = useState(null);
  const [error, setError] = useState(null);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    planesSuscripcionApi
      .list()
      .then((data) => setPlanes(Array.isArray(data) ? data : []))
      .catch(() => setError(true));
  }, []);

  const elegirPlan = (plan) => {
    const destino = `/suscripcion/${plan.id}/checkout`;
    navigate(isAuthenticated ? destino : `/login?next=${encodeURIComponent(destino)}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 py-14">
      <div className="max-w-xl mb-14">
        <h1 className="font-display text-3xl md:text-4xl mb-4">Suscripción de café</h1>
        <p className="text-sm md:text-base text-muted">
          Elegí un plan y recibí tu café favorito automáticamente, sin tener que
          acordarte de volver a pedirlo. Podés pausar o cancelar cuando quieras.
        </p>
      </div>

      {error && <ErrorState message="No pudimos cargar los planes. Verificá que el backend esté corriendo." />}
      {!error && planes === null && <Loader />}
      {planes && planes.length === 0 && (
        <EmptyState title="Todavía no hay planes de suscripción" hint="Agregalos desde el panel admin." />
      )}

      {planes && planes.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {planes.map((plan) => (
            <div key={plan.id} className="border hairline p-6 flex flex-col">
              <h2 className="font-display text-xl mb-2">{plan.nombre}</h2>
              {plan.descripcion && <p className="text-sm text-muted mb-4 flex-1">{plan.descripcion}</p>}
              <div className="text-xs uppercase tracking-wide text-muted mb-1">
                {FRECUENCIA_LABEL[plan.frecuencia] || plan.frecuencia} · {plan.gramos} g
              </div>
              <p className="font-display text-2xl mb-6">{formatPrice(plan.precio)}</p>
              <button
                onClick={() => elegirPlan(plan)}
                className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-3.5 hover:opacity-90 transition"
              >
                Elegir plan
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}