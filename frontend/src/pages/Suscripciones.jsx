import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { planesSuscripcionApi } from '../api/resources';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/format';
import { ArrowRight } from 'lucide-react';
import Reveal from '../components/Reveal';
import { Loader, EmptyState, ErrorState } from '../components/State';

// Un bloque de color sólido por plan (sin cards con borde)
const TONOS = ['bg-terracota text-bg', 'bg-cafe text-bg', 'bg-ink text-bg'];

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
    <div className="shell pb-28 pt-12 md:pb-40 md:pt-20">
      <p className="eyebrow mb-6 text-muted">Recibí tu café sin pedirlo</p>
      <h1 className="display t-mega mb-8">
        <Reveal as="span" variant="mask" className="block">
          Suscripción
        </Reveal>
      </h1>
      <Reveal delay={150}>
        <p className="mb-16 max-w-xl text-[15px] leading-relaxed text-ink/75 md:mb-24 md:text-base">
          Elegí un plan y recibí tu café favorito automáticamente, sin tener que
          acordarte de volver a pedirlo. Podés pausar o cancelar cuando quieras.
        </p>
      </Reveal>

      {error && <ErrorState message="No pudimos cargar los planes. Verificá que el backend esté corriendo." />}
      {!error && planes === null && <Loader />}
      {planes && planes.length === 0 && (
        <EmptyState title="Todavía no hay planes de suscripción" hint="Agregalos desde el panel admin." />
      )}

      {planes && planes.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {planes.map((plan, i) => (
            <Reveal
              key={plan.id}
              delay={i * 100}
              className={`flex min-h-[26rem] flex-col justify-between p-7 md:p-10 ${TONOS[i % TONOS.length]}`}
            >
              <p className="eyebrow opacity-80">
                {FRECUENCIA_LABEL[plan.frecuencia] || plan.frecuencia} · {plan.gramos} g
              </p>
              <div>
                <h2 className="display t-l">{plan.nombre}</h2>
                {plan.descripcion && <p className="mt-5 max-w-xs text-sm leading-relaxed opacity-80">{plan.descripcion}</p>}
                <p className="mt-8 font-display text-3xl tabular-nums">{formatPrice(plan.precio)}</p>
                <button type="button" onClick={() => elegirPlan(plan)} className="btn-line mt-8 hover:bg-bg hover:text-ink">
                  Elegir plan <ArrowRight size={14} strokeWidth={1.5} />
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}