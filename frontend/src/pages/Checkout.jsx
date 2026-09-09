import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ventasApi, clientesApi } from '../api/resources';
import { formatPrice } from '../utils/format';
import { DEPARTAMENTOS, calcularCostoEnvioEstimado, ENVIO_GRATIS_DESDE } from '../utils/envio';

const METODOS_PAGO = [
  { value: 'mercado_pago', label: 'Mercado Pago' },
  { value: 'red_cobranza', label: 'Redes de cobranza (Abitab / Redpagos)' },
];

export default function Checkout() {
  const { items, total: subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    tipo_envio: 'domicilio', // 'domicilio' | 'retiro'
    departamento: '',
    ciudad: '',
    numero: '',
    apartamento: '',
    metodo_pago: 'mercado_pago',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(false);
  const [confirmacion, setConfirmacion] = useState(null);

  const setCampo = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  // Precargamos nombre/email/teléfono desde la ficha del cliente, si ya
  // los tiene cargados (así no los vuelve a tipear en cada compra). El
  // apellido lo completa siempre, porque tu tabla "clientes" todavía no
  // lo guarda por separado.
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
        }));
      })
      .catch(() => {});
  }, [user]);

  const esDomicilio = form.tipo_envio === 'domicilio';

  // Solo para mostrar una estimación mientras completa el formulario; el
  // costo definitivo lo calcula y devuelve el backend.
  const envioEstimado = useMemo(() => {
    if (!esDomicilio) return 0; // retirar en el local siempre es gratis
    return calcularCostoEnvioEstimado(form.departamento, subtotal);
  }, [esDomicilio, form.departamento, subtotal]);

  const totalEstimado = subtotal + (envioEstimado || 0);

  const validar = () => {
    if (!form.nombre || !form.apellido || !form.email || !form.telefono) {
      return 'Completá tus datos personales (nombre, apellido, email y teléfono).';
    }
    if (esDomicilio && (!form.departamento || !form.ciudad || !form.numero)) {
      return 'Completá departamento, ciudad y número para el envío a domicilio.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const mensajeError = validar();
    if (mensajeError) {
      setError(mensajeError);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await ventasApi.create({
        cliente_id: user?.cliente_id,
        nombre: form.nombre,
        apellido: form.apellido,
        email: form.email,
        telefono: form.telefono,
        tipo_envio: form.tipo_envio,
        departamento: esDomicilio ? form.departamento : undefined,
        ciudad: esDomicilio ? form.ciudad : undefined,
        numero: esDomicilio ? form.numero : undefined,
        apartamento: esDomicilio ? form.apartamento : undefined,
        metodo_pago: form.metodo_pago,
        productos: items.map((item) => ({
          producto_id: item.id,
          cantidad: item.cantidad,
          precio: item.precio,
          nombre: item.nombre, // solo la usa el correo de confirmación
        })),
      });

      setConfirmacion(data);
      clearCart();
      setOk(true);
    } catch (err) {
      setError(
        (typeof err?.response?.data === 'string' ? err.response.data : null) ||
          err?.response?.data?.message ||
          'No pudimos confirmar el pedido. Revisá que el backend esté corriendo.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (ok) {
    const metodoPagoLabel = METODOS_PAGO.find((m) => m.value === confirmacion?.metodo_pago)?.label;
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-3xl mb-4">¡Gracias por tu compra!</h1>
        {confirmacion?.id && <p className="text-xs text-muted mb-4">Pedido #{confirmacion.id}</p>}
        {confirmacion && (
          <div className="text-sm text-muted mb-6 space-y-1">
            <p>Subtotal: {formatPrice(confirmacion.subtotal)}</p>
            <p>Envío: {confirmacion.costo_envio ? formatPrice(confirmacion.costo_envio) : 'Gratis'}</p>
            <p className="font-display text-lg text-ink">Total: {formatPrice(confirmacion.total)}</p>
          </div>
        )}
        <p className="text-sm text-muted mb-2">
          {confirmacion?.tipo_envio === 'retiro'
            ? 'Te vamos a avisar cuando esté listo para retirar.'
            : 'Te vamos a contactar para coordinar la entrega.'}
        </p>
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
    <div className="max-w-2xl mx-auto px-5 py-12">
      <h1 className="font-display text-2xl mb-8">Confirmar pedido</h1>

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* 1. Datos personales */}
        <section>
          <h2 className="font-display text-lg mb-4">1. Datos personales</h2>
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

        {/* 2. Envío */}
        <section>
          <h2 className="font-display text-lg mb-4">2. Envío</h2>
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
                {subtotal >= ENVIO_GRATIS_DESDE ? 'Gratis' : 'Según departamento'}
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

        {/* 3. Pago */}
        <section>
          <h2 className="font-display text-lg mb-4">3. Pago</h2>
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
            Todavía no procesamos el pago acá: al confirmar el pedido te vamos a enviar por email las
            instrucciones para completarlo con el método que elijas.
          </p>
        </section>

        {/* 4. Resumen */}
        <section>
          <h2 className="font-display text-lg mb-4">4. Resumen</h2>
          <div className="divide-y hairline border-t border-b hairline text-sm mb-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between py-3">
                <span>
                  {item.nombre} × {item.cantidad}
                </span>
                <span>{formatPrice(item.precio * item.cantidad)}</span>
              </div>
            ))}
          </div>
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Envío</span>
              <span>{envioEstimado === null ? '—' : envioEstimado === 0 ? 'Gratis' : formatPrice(envioEstimado)}</span>
            </div>
            <div className="flex justify-between font-display text-xl pt-2">
              <span>Total</span>
              <span>{formatPrice(totalEstimado)}</span>
            </div>
          </div>
        </section>

        {error && <p className="text-xs text-accent">{error}</p>}

        <button
          disabled={loading}
          className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Confirmando…' : 'Confirmar pedido'}
        </button>
      </form>
    </div>
  );
}