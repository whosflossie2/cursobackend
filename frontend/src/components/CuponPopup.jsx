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
    // Celular: cartel chico en la esquina inferior, sin fondo oscuro (la
    //          página sigue usable). Desktop (md+): modal centrado.
    <div
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-50 w-56 md:inset-0 md:bottom-auto md:right-auto md:flex md:w-auto md:items-center md:justify-center md:bg-ink/50 md:p-4"
      onClick={cerrar}
    >
      <div
        role="dialog"
        aria-label="Cupón de bienvenida"
        className="relative grid h-auto w-full overflow-hidden bg-bg md:max-w-3xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={cerrar}
          aria-label="Cerrar"
          className="absolute right-0 top-0 z-10 flex h-10 w-10 items-center justify-center text-2xl leading-none text-ink md:right-2 md:top-2"
        >
          ×
        </button>

        <div className="flex flex-col justify-center p-5 md:px-12 md:py-14">
          <p className="eyebrow mb-3 text-[10px] text-muted">Bienvenida</p>
          <h2 className="display mb-4 pr-6 text-xl md:pr-0 md:text-[2.6rem]">10% off en tu primera compra</h2>
          <p className="mb-6 hidden text-sm leading-relaxed text-ink/70 md:block">
            Usá este código en el checkout y llevate un 10% de descuento en cualquier pedido.
          </p>

          <div className="flex flex-col gap-3 border border-dashed border-ink/35 p-3 md:flex-row md:items-center md:justify-between md:px-4">
            <span className="font-display text-base tracking-[0.18em] md:text-lg">{CODIGO_CUPON}</span>
            <button
              type="button"
              onClick={copiarCodigo}
              className="eyebrow bg-ink px-4 py-2.5 text-[10px] text-bg transition-colors duration-500 hover:bg-terracota"
            >
              {copiado ? '¡Copiado!' : 'Copiar código'}
            </button>
          </div>

          <button type="button" onClick={cerrar} className="eyebrow link-underline mt-6 hidden self-start md:block">
            Seguir viendo la tienda
          </button>
        </div>

        <div className="hidden md:block md:min-h-[440px]">
          <img
            src="https://images.unsplash.com/photo-1719488757646-711cdaa7ca2c?q=75&w=700&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt="Bienvenida, 10% off"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}