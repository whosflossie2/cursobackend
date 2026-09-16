import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Mapa de la dirección de envío usando Leaflet + tiles de OpenStreetMap.
// No requiere API key. A diferencia del iframe de "export/embed.html",
// acá el control de atribución es un texto chico en la esquina en vez
// de la barra completa — pero seguimos mostrándolo porque la licencia
// de OpenStreetMap (ODbL) lo exige.
//
// Requiere: npm install leaflet
//
// Props:
//  - departamento, ciudad, direccion, numero: strings del form de checkout
const DEBOUNCE_MS = 900;
const ZOOM = 16;

// Ícono por defecto de Leaflet (si no se hace esto, no se ven los pines
// porque el bundler no resuelve las rutas de las imágenes del paquete).
const icono = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export default function MapaDireccion({ departamento, ciudad, direccion, numero }) {
  const [estado, setEstado] = useState('idle'); // idle | buscando | ok | no_encontrada | error
  const [label, setLabel] = useState('');
  const timeoutRef = useRef(null);
  const abortRef = useRef(null);

  const contenedorRef = useRef(null);
  const mapaRef = useRef(null);
  const marcadorRef = useRef(null);

  const direccionCompleta = [direccion && numero ? `${direccion} ${numero}` : direccion, ciudad, departamento, 'Uruguay']
    .filter(Boolean)
    .join(', ');

  const listoParaBuscar = Boolean(direccion && numero && ciudad && departamento);

  // Geocodifica con Nominatim (debounced)
  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (abortRef.current) abortRef.current.abort();

    if (!listoParaBuscar) {
      setEstado('idle');
      return;
    }

    setEstado('buscando');
    timeoutRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const params = new URLSearchParams({
          format: 'jsonv2',
          q: direccionCompleta,
          countrycodes: 'uy',
          limit: '1',
        });
        const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        const data = await res.json();
        if (data?.length) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          setLabel(data[0].display_name);
          setEstado('ok');
          pintarMapa(lat, lon);
        } else {
          setEstado('no_encontrada');
        }
      } catch (err) {
        if (err.name !== 'AbortError') setEstado('error');
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [direccionCompleta, listoParaBuscar]);

  // Crea o actualiza el mapa de Leaflet cuando hay coordenadas
  const pintarMapa = (lat, lon) => {
    if (!contenedorRef.current) return;

    if (!mapaRef.current) {
      mapaRef.current = L.map(contenedorRef.current, {
        attributionControl: false, // la agregamos manualmente sin el prefijo "Leaflet"
        zoomControl: true,
      }).setView([lat, lon], ZOOM);

      L.control
        .attribution({ prefix: false })
        .addTo(mapaRef.current);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(mapaRef.current);

      marcadorRef.current = L.marker([lat, lon], { icon: icono }).addTo(mapaRef.current);
    } else {
      mapaRef.current.setView([lat, lon], ZOOM);
      marcadorRef.current.setLatLng([lat, lon]);
    }

    // El contenedor pasa de "hidden" (display:none) a visible recién cuando
    // React re-renderiza con estado === 'ok', un instante después de esto.
    // Si Leaflet mide el tamaño mientras seguía oculto, calcula 0x0 y los
    // tiles quedan mal dimensionados (los cuadros celestes de la captura).
    // Por eso forzamos un recálculo en el próximo frame y de nuevo poco después.
    requestAnimationFrame(() => mapaRef.current?.invalidateSize());
    setTimeout(() => mapaRef.current?.invalidateSize(), 150);
  };

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      if (mapaRef.current) {
        mapaRef.current.remove();
        mapaRef.current = null;
      }
    };
  }, []);

  if (!listoParaBuscar) return null;

  return (
    <div className="sm:col-span-2">
      <p className="text-xs uppercase tracking-wide text-muted mb-1">Ubicación estimada</p>

      {estado === 'buscando' && (
        <p className="text-xs text-muted border hairline px-3 py-2">Buscando la dirección en el mapa…</p>
      )}

      {estado === 'no_encontrada' && (
        <p className="text-xs text-muted border hairline px-3 py-2">
          No pudimos ubicar esa dirección en el mapa. Podés seguir con la compra igual: la revisamos al coordinar la
          entrega.
        </p>
      )}

      {estado === 'error' && (
        <p className="text-xs text-muted border hairline px-3 py-2">No se pudo cargar el mapa en este momento.</p>
      )}

      {/* El div del mapa se mantiene montado (solo oculto) para no perder la instancia de Leaflet */}
      <div className={`border hairline overflow-hidden ${estado === 'ok' ? '' : 'hidden'}`}>
        <div ref={contenedorRef} style={{ height: 220, width: '100%' }} />
        {estado === 'ok' && (
          <div className="px-3 py-2 text-xs text-muted truncate">{label}</div>
        )}
      </div>
    </div>
  );
}