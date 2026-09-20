import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { newsletterApi } from '../api/resources';
import Reveal from './Reveal';

// Mensajes del backend: solo los mostramos si son texto corto. Ante un error
// (ej: email duplicado => el backend responde 500 con una página de error
// HTML) nunca volcamos ese HTML en pantalla.
function mensajeSeguro(data, porDefecto) {
  return typeof data === 'string' && data.length > 0 && data.length < 140 && !data.includes('<') ? data : porDefecto;
}

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [estado, setEstado] = useState('idle'); // idle | cargando | ok | error
  const [mensaje, setMensaje] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (estado === 'cargando') return;
    setEstado('cargando');
    try {
      const data = await newsletterApi.suscribirse(email);
      setMensaje(mensajeSeguro(data, '¡Te sumaste al club!'));
      setEstado('ok');
      setEmail('');
    } catch (err) {
      setMensaje(
        mensajeSeguro(
          err?.response?.data,
          'No pudimos sumarte ahora. Si ya estás en el club, no hace falta repetirlo; si no, probá de nuevo en un rato.'
        )
      );
      setEstado('error');
    }
  };

  return (
    <section className="bg-salvia-light text-ink" aria-labelledby="newsletter-title">
      <div className="shell grid gap-12 py-20 md:grid-cols-[1.2fr_1fr] md:items-end md:py-28 lg:py-36">
        <div>
          <Reveal as="p" className="eyebrow mb-8 text-ink/70">
            El club
          </Reveal>
          <Reveal as="h2" variant="mask" id="newsletter-title" className="display t-xl">
            Unite al club
          </Reveal>
        </div>

        <Reveal delay={150}>
          <p className="mb-8 max-w-sm text-[15px] leading-relaxed text-ink/80">
            Enterate antes que nadie de nuevos ingresos y promociones.
          </p>

          {estado === 'ok' ? (
            <p className="border-b border-ink py-4 text-base" role="status">
              {mensaje}
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="flex items-center border-b border-ink" noValidate={false}>
              <label htmlFor="newsletter-email" className="sr-only">
                Tu email
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                autoComplete="email"
                placeholder="Tu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-w-0 flex-1 bg-transparent py-4 text-base outline-none placeholder:text-ink/45"
              />
              <button
                type="submit"
                disabled={estado === 'cargando'}
                className="eyebrow flex shrink-0 items-center gap-2 py-4 pl-4 transition-opacity hover:opacity-60 disabled:opacity-40"
              >
                {estado === 'cargando' ? 'Enviando' : 'Sumarme'} <ArrowRight size={14} strokeWidth={1.5} />
              </button>
            </form>
          )}
          {estado === 'error' && (
            <p className="mt-3 text-sm text-terracota-dark" role="alert">
              {mensaje}
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}