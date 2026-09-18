import { useEffect, useState } from 'react';

const CODIGO_CUPON = 'BIENVENIDA10';
const KEY_CERRADO = 'cuponPopupCerrado';
const KEY_USADO = 'cuponPopupUsado';
const DELAY_MS = 3000;

export default function CuponPopup() {
  const [visible, setVisible] = useState(false);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    const yaCerrado = localStorage.getItem(KEY_CERRADO);
    const yaUsado = localStorage.getItem(KEY_USADO);
    if (yaCerrado || yaUsado) return;

    const timer = setTimeout(() => setVisible(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const cerrar = () => {
    localStorage.setItem(KEY_CERRADO, 'true');
    setVisible(false);
  };

  const copiarCodigo = async () => {
    try {
      await navigator.clipboard.writeText(CODIGO_CUPON);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Si el navegador bloquea el clipboard, no rompemos nada: el
      // código ya está bien visible para copiarlo a mano.
    }
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
      onClick={cerrar}
    >
      <div
        className="relative bg-bg w-full max-w-2xl grid md:grid-cols-2 overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={cerrar}
          aria-label="Cerrar"
          className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center bg-bg/80 hover:bg-bg text-ink text-lg leading-none"
        >
          ×
        </button>

        {/* Mitad blanca: info del cupón */}
        <div className="order-2 md:order-1 flex flex-col justify-center px-8 py-10 sm:px-10">
          <p className="text-xs uppercase tracking-[0.2em] text-muted mb-3">Bienvenida</p>
          <h2 className="font-display text-ink text-3xl leading-tight mb-4">
            10% off en tu primera compra
          </h2>
          <p className="text-sm text-muted mb-6">
            Usá este código en el checkout y llevate un 10% de descuento en cualquier pedido.
          </p>

          <div className="flex items-center gap-3 border-2 border-dashed border-line px-4 py-3 mb-4">
            <span className="font-display text-lg tracking-widest flex-1">{CODIGO_CUPON}</span>
            <button
              onClick={copiarCodigo}
              className="text-xs uppercase tracking-wide bg-primary text-bg px-3 py-2 hover:opacity-90 transition whitespace-nowrap"
            >
              {copiado ? '¡Copiado!' : 'Copiar código'}
            </button>
          </div>

          <button
            onClick={cerrar}
            className="text-xs uppercase tracking-wide link-underline self-start"
          >
            Seguir viendo la tienda
          </button>
        </div>

        {/* Mitad imagen */}
        <div className="order-1 md:order-2 min-h-[200px] md:min-h-[420px]">
          <img
            src="https://images.unsplash.com/photo-1719488757646-711cdaa7ca2c?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt="Bienvenida, 10% off"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}