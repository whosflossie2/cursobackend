import { ENVIO_GRATIS_DESDE } from '../utils/envio';
import { formatPrice } from '../utils/format';

// Barra finita, estática. El umbral sale de utils/envio.js (espejo del backend),
// así el texto nunca queda desincronizado con el costo real de envío.
export default function AnnouncementBar() {
  return (
    <div className="bg-cafe text-bg/90">
      <p className="eyebrow flex h-9 items-center justify-center gap-4 px-4 text-center text-[10px] sm:text-[11px]">
        <span className="sm:hidden">Envío gratis desde {formatPrice(ENVIO_GRATIS_DESDE)}</span>
        <span className="hidden sm:inline">Envío gratis en compras superiores a {formatPrice(ENVIO_GRATIS_DESDE)}</span>
        <span aria-hidden className="hidden h-3 w-px bg-bg/30 sm:block" />
        <span className="hidden sm:inline">Cambios sin cargo dentro de los 5 días</span>
      </p>
    </div>
  );
}