import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { planesSuscripcionApi, suscripcionesApi, clientesApi } from '../api/resources';
import { formatPrice } from '../utils/format';
import { DEPARTAMENTOS, calcularCostoEnvioEstimado, ENVIO_GRATIS_DESDE } from '../utils/envio';
import CheckoutSteps from '../components/CheckoutSteps';
import OrderSummary from '../components/OrderSummary';
import { Loader, ErrorState } from '../components/State';

const METODOS_PAGO = [
  { value: 'mercado_pago', label: 'Mercado Pago' },
  { value: 'red_cobranza', label: 'Redes de cobranza (Abitab / Redpagos)' },
];

const FRECUENCIA_LABEL = {
  semanal: 'cada semana',
  quincenal: 'cada 15 días',
  mensual: 'cada mes',
};

const STEPS = [
  { key: 'plan', label: 'Plan' },
  { key: 'envio', label: 'Envío' },
  { key: 'pago', label: 'Pago' },
];

export default function SuscripcionCheckout() {
  const { planId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);
  const [planError, setPlanError] = useState(false);
  const [step, setStep] = useState('envio');

  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    tipo_envio: 'domicilio',
    departamento: '',
    ciudad: '',
    direccion: '',
    numero: '',
    apartamento: '',
    metodo_pago: 'mercado_pago',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(false);
  const [confirmacion, setConfirmacion] = useState(null);

  const setCampo = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  useEffect(() => {
    planesSuscripcionApi
      .get(planId)
      .then((data) => setPlan(Array.isArray(data) ? data[0] : data))
      .catch(() => setPlanError(true));
  }, [planId]);

  useEffect(() => {
    if (!user?.cliente_id) return;
    clientesApi
      .get(user.cliente_id)
      .then((data) => {
        const cliente = Array.isArray(data) ? data[0] : data;
        if (!cliente) return;
        setForm((f) => ({
          ...f,
          nombre: f.nombre || cliente.nombre || '',
          email: f.email || cliente.email || '',
          telefono: f.telefono || cliente.telefono || '',
          departamento: f.departamento || cliente.departamento || '',
          ciudad: f.ciudad || cliente.ciudad || '',
          direccion: f.direccion || cliente.direccion || '',
          numero: f.numero || cliente.numero || '',
          apartamento: f.apartamento || cliente.apartamento || '',
        }));
      })
      .catch(() => {});
  }, [user]);

  const esDomicilio = form.tipo_envio === 'domicilio';
  const precioPlan = plan ? Number(plan.precio) : 0;

  const envioEstimado = useMemo(() => {
    if (!esDomicilio) return 0;
    if (!form.departamento) return null;
    return calcularCostoEnvioEstimado(form.departamento, precioPlan);
  }, [esDomicilio, form.departamento, precioPlan]);

  const totalEstimado = precioPlan + (envioEstimado || 0);

  const validarEnvio = () => {
    if (!form.nombre || !form.apellido || !form.email || !form.telefono) {
      return 'Completá tus datos personales (nombre, apellido, email y teléfono).';
    }
    if (esDomicilio && (!form.departamento || !form.ciudad || !form.direccion || !form.numero)) {
      return 'Completá departamento, ciudad, dirección y número para el envío a domicilio.';
    }
    return null;
  };

  const irAPago = (e) => {
    e.preventDefault();
    const mensajeError = validarEnvio();
    if (mensajeError) {
      setError(mensajeError);
      return;
    }
    setError(null);
    setStep('pago');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await suscripcionesApi.create({
        plan_id: plan.id,
        nombre: form.nombre,
        apellido: form.apellido,
        email: form.email,
        telefono: form.telefono,
        tipo_envio: form.tipo_envio,
        departamento: esDomicilio ? form.departamento : undefined,
        ciudad: esDomicilio ? form.ciudad : undefined,
        direccion: esDomicilio ? form.direccion : undefined,
        numero: esDomicilio ? form.numero : undefined,
        apartamento: esDomicilio ? form.apartamento : undefined,
        metodo_pago: form.metodo_pago,
      });

      setConfirmacion(data);
      setOk(true);
    } catch (err) {
      setError(
        (typeof err?.response?.data === 'string' ? err.response.data : null) ||
          err?.response?.data?.message ||
          'No pudimos activar tu suscripción. Revisá que el backend esté corriendo.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (planError) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center">
        <ErrorState message="No encontramos ese plan de suscripción." />
        <Link to="/suscripciones" className="text-xs uppercase tracking-wide link-underline mt-4 inline-block">
          Ver planes disponibles
        </Link>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24">
        <Loader />
      </div>
    );
  }

  if (ok) {
    const metodoPagoLabel = METODOS_PAGO.find((m) => m.value === form.metodo_pago)?.label;
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-3xl mb-4">¡Listo, ya sos parte del club!</h1>
        <p className="text-sm text-muted mb-6">
          Activamos tu suscripción a <span className="text-ink">{plan.nombre}</span>.
        </p>
        {confirmacion?.proxima_entrega && (
          <p className="text-sm text-muted mb-8">
            Tu primera entrega está prevista para el{' '}
            <span className="text-ink">
              {new Date(confirmacion.proxima_entrega).toLocaleDateString('es-UY')}
            </span>
            .
          </p>
        )}
        {metodoPagoLabel && (
          <p className="text-sm text-muted mb-8">
            Vas a recibir por email las instrucciones para pagar con {metodoPagoLabel}.
          </p>
        )}
        <button onClick={() => navigate('/catalogo')} className="text-xs uppercase tracking-wide link-underline">
          Seguir comprando
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <div className="flex items-center justify-between mb-8 pb-6 border-b hairline">
        <h1 className="font-display text-2xl">{step === 'envio' ? 'Datos de contacto y envío' : 'Método de pago'}</h1>
        <CheckoutSteps current={step} onStepClick={setStep} steps={STEPS} firstStepHref="/suscripciones" />
      </div>

      <div className="grid md:grid-cols-3 gap-10">
        <div className="md:col-span-2">
          {step === 'envio' && (
            <form onSubmit={irAPago} className="space-y-10">
              <section>
                <h2 className="font-display text-lg mb-4">Contacto</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs uppercase tracking-wide text-muted">Nombre</label>
                    <input
                      required
                      value={form.nombre}
                      onChange={(e) => setCampo('nombre', e.target.value)}
                      className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wide text-muted">Apellido</label>
                    <input
                      required
                      value={form.apellido}
                      onChange={(e) => setCampo('apellido', e.target.value)}
                      className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wide text-muted">Email</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setCampo('email', e.target.value)}
                      className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wide text-muted">Teléfono</label>
                    <input
                      type="tel"
                      required
                      value={form.telefono}
                      onChange={(e) => setCampo('telefono', e.target.value)}
                      className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
                    />
                  </div>
                </div>
              </section>

              <section>
                <h2 className="font-display text-lg mb-4">Envío</h2>
                <div className="space-y-2 mb-5">
                  <label className="flex items-center gap-3 border hairline px-4 py-3 cursor-pointer">
                    <input
                      type="radio"
                      name="tipo_envio"
                      checked={esDomicilio}
                      onChange={() => setCampo('tipo_envio', 'domicilio')}
                    />
                    <span className="text-sm flex-1">Envío a domicilio</span>
                    <span className="text-xs text-muted">
                      {precioPlan >= ENVIO_GRATIS_DESDE ? 'Gratis' : 'Según departamento'}
                    </span>
                  </label>
                  <label className="flex items-center gap-3 border hairline px-4 py-3 cursor-pointer">
                    <input
                      type="radio"
                      name="tipo_envio"
                      checked={!esDomicilio}
                      onChange={() => setCampo('tipo_envio', 'retiro')}
                    />
                    <span className="text-sm flex-1">Retiro en el local</span>
                    <span className="text-xs text-muted">Gratis</span>
                  </label>
                </div>

                {esDomicilio && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="text-xs uppercase tracking-wide text-muted">Departamento</label>
                      <select
                        required
                        value={form.departamento}
                        onChange={(e) => setCampo('departamento', e.target.value)}
                        className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
                      >
                        <option value="">Elegí un departamento…</option>
                        {DEPARTAMENTOS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-wide text-muted">Ciudad</label>
                      <input
                        required
                        value={form.ciudad}
                        onChange={(e) => setCampo('ciudad', e.target.value)}
                        className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs uppercase tracking-wide text-muted">Dirección</label>
                      <input
                        required
                        placeholder="Calle"
                        value={form.direccion}
                        onChange={(e) => setCampo('direccion', e.target.value)}
                        className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-wide text-muted">Número</label>
                      <input
                        required
                        value={form.numero}
                        onChange={(e) => setCampo('numero', e.target.value)}
                        className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-wide text-muted">Apartamento (opcional)</label>
                      <input
                        value={form.apartamento}
                        onChange={(e) => setCampo('apartamento', e.target.value)}
                        className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
                      />
                    </div>
                    <p className="sm:col-span-2 text-xs text-muted">
                      Envío gratis en compras desde {formatPrice(ENVIO_GRATIS_DESDE)}.
                    </p>
                  </div>
                )}
              </section>

              {error && <p className="text-xs text-accent">{error}</p>}

              <button className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition">
                Continuar a pago
              </button>
              <Link to="/suscripciones" className="block text-center text-xs uppercase tracking-wide link-underline">
                ← Volver a los planes
              </Link>
            </form>
          )}

          {step === 'pago' && (
            <form onSubmit={handleSubmit} className="space-y-10">
              <section>
                <h2 className="font-display text-lg mb-4">Método de pago</h2>
                <div className="space-y-2">
                  {METODOS_PAGO.map((m) => (
                    <label key={m.value} className="flex items-center gap-3 border hairline px-4 py-3 cursor-pointer">
                      <input
                        type="radio"
                        name="metodo_pago"
                        checked={form.metodo_pago === m.value}
                        onChange={() => setCampo('metodo_pago', m.value)}
                      />
                      <span className="text-sm">{m.label}</span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-muted mt-3">
                  Te vamos a cobrar {formatPrice(precioPlan)} {FRECUENCIA_LABEL[plan.frecuencia] || 'periódicamente'}, y
                  te avisamos por email antes de cada entrega con las instrucciones de pago.
                </p>
              </section>

              {error && <p className="text-xs text-accent">{error}</p>}

              <button
                disabled={loading}
                className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition disabled:opacity-50"
              >
                {loading ? 'Activando…' : 'Confirmar suscripción'}
              </button>
              <button
                type="button"
                onClick={() => setStep('envio')}
                className="block w-full text-center text-xs uppercase tracking-wide link-underline"
              >
                ← Volver a envío
              </button>
            </form>
          )}
        </div>

        <OrderSummary
          items={[
            {
              id: plan.id,
              nombre: `${plan.nombre} · ${plan.gramos} g`,
              cantidad: 1,
              precio: precioPlan,
              imagen: null,
            },
          ]}
          subtotal={precioPlan}
          envio={envioEstimado}
          total={totalEstimado}
          editHref="/suscripciones"
          title="Tu plan"
          editLabel="Cambiar plan"
        />
      </div>
    </div>
  );
}