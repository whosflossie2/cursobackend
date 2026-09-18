import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ventasApi, clientesApi, cuponesApi } from '../api/resources';
import { formatPrice } from '../utils/format';
import { DEPARTAMENTOS, calcularCostoEnvioEstimado, ENVIO_GRATIS_DESDE } from '../utils/envio';
import CheckoutSteps from '../components/CheckoutSteps';
import OrderSummary from '../components/OrderSummary';
import MapaDireccion from '../components/MapaDireccion';

const METODOS_PAGO = [
  { value: 'mercado_pago', label: 'Mercado Pago' },
  { value: 'red_cobranza', label: 'Redes de cobranza (Abitab / Redpagos)' },
];

export default function Checkout() {
  const { items, total: subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('envio'); // 'envio' | 'pago'

  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    tipo_envio: 'domicilio', // 'domicilio' | 'retiro'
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

  const [cuponInput, setCuponInput] = useState('');
  const [cupon, setCupon] = useState(null); // { codigo, descuento, mensaje } una vez validado
  const [cuponError, setCuponError] = useState(null);
  const [validandoCupon, setValidandoCupon] = useState(false);

  const setCampo = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  // Precargamos nombre/email/teléfono/dirección desde la ficha del cliente,
  // si ya los tiene cargados (así no los vuelve a tipear en cada compra).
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

  // null = todavía no sabemos el costo (falta elegir departamento)
  const envioEstimado = useMemo(() => {
    if (!esDomicilio) return 0;
    if (!form.departamento) return null;
    return calcularCostoEnvioEstimado(form.departamento, subtotal);
  }, [esDomicilio, form.departamento, subtotal]);

  const descuento = cupon?.descuento || 0;
  const totalEstimado = subtotal - descuento + (envioEstimado || 0);

  const aplicarCupon = async (e) => {
    e.preventDefault();
    if (!cuponInput.trim()) return;
    setValidandoCupon(true);
    setCuponError(null);
    try {
      const data = await cuponesApi.validar(cuponInput.trim(), subtotal);
      if (data?.valido) {
        setCupon(data);
        setCuponError(null);
      } else {
        setCupon(null);
        setCuponError(data?.mensaje || 'Ese cupón no es válido.');
      }
    } catch {
      setCupon(null);
      setCuponError('No pudimos validar el cupón. Probá de nuevo.');
    } finally {
      setValidandoCupon(false);
    }
  };

  const quitarCupon = () => {
    setCupon(null);
    setCuponInput('');
    setCuponError(null);
  };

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
      const data = await ventasApi.create({
        cliente_id: user?.cliente_id,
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
        cupon_codigo: cupon?.codigo,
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
      if (data?.cupon_codigo) {
        localStorage.setItem('cuponPopupUsado', 'true');
      }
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
            {confirmacion.descuento > 0 && (
              <p>
                Descuento {confirmacion.cupon_codigo ? `(${confirmacion.cupon_codigo})` : ''}: -
                {formatPrice(confirmacion.descuento)}
              </p>
            )}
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
    <div className="max-w-6xl mx-auto px-5 py-10">
      <div className="flex items-center justify-between mb-8 pb-6 border-b hairline">
        <h1 className="font-display text-2xl">{step === 'envio' ? 'Datos de contacto y envío' : 'Método de pago'}</h1>
        <CheckoutSteps current={step} onStepClick={setStep} />
      </div>

      <div className="grid md:grid-cols-3 gap-10">
        {/* Left: form */}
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

                    <MapaDireccion
                      departamento={form.departamento}
                      ciudad={form.ciudad}
                      direccion={form.direccion}
                      numero={form.numero}
                    />
                  </div>
                )}
              </section>

              {error && <p className="text-xs text-accent">{error}</p>}

              <button className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition">
                Continuar a pago
              </button>
              <Link to="/carrito" className="block text-center text-xs uppercase tracking-wide link-underline">
                ← Volver al carrito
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
                  Todavía no procesamos el pago acá: al confirmar el pedido te vamos a enviar por email las
                  instrucciones para completarlo con el método que elijas.
                </p>
              </section>

              {error && <p className="text-xs text-accent">{error}</p>}

              <button
                disabled={loading}
                className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition disabled:opacity-50"
              >
                {loading ? 'Confirmando…' : 'Finalizar compra'}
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

        {/* Right: order summary */}
        <div>
          <div className="bg-surface px-6 pt-6 -mb-px">
            <label className="text-xs uppercase tracking-wide text-muted">Código de descuento</label>
            {cupon ? (
              <div className="mt-1 flex items-center justify-between bg-bg border hairline px-3 py-2">
                <span className="text-sm">
                  {cupon.codigo} <span className="text-accent">aplicado</span>
                </span>
                <button
                  type="button"
                  onClick={quitarCupon}
                  className="text-xs uppercase tracking-wide link-underline"
                >
                  Quitar
                </button>
              </div>
            ) : (
              <form onSubmit={aplicarCupon} className="mt-1 flex gap-2">
                <input
                  value={cuponInput}
                  onChange={(e) => setCuponInput(e.target.value)}
                  placeholder="Ej: BIENVENIDA10"
                  className="flex-1 bg-bg border hairline px-3 py-2 text-sm uppercase"
                />
                <button
                  disabled={validandoCupon}
                  className="bg-primary text-bg text-xs uppercase tracking-wide px-4 disabled:opacity-50"
                >
                  {validandoCupon ? '...' : 'Aplicar'}
                </button>
              </form>
            )}
            {cuponError && <p className="text-xs text-accent mt-2">{cuponError}</p>}
          </div>

          <OrderSummary
            items={items}
            subtotal={subtotal}
            envio={envioEstimado}
            descuento={descuento}
            cuponCodigo={cupon?.codigo}
            total={totalEstimado}
            editHref="/carrito"
          />
        </div>
      </div>
    </div>
  );
}