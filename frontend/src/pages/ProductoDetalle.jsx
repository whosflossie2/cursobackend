import { useEffect, useMemo, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react';
import { productosApi } from '../api/resources';
import ProductGallery from '../components/ProductGallery';
import ProductCarousel from '../components/ProductCarousel';
import Reveal from '../components/Reveal';
import { formatPrice } from '../utils/format';
import { getProductImages } from '../utils/images';
import { useCart } from '../context/CartContext';
import { useCartUI } from '../context/CartUIContext';
import { ErrorState } from '../components/State';

// Intensidad / dulzor / acidez / cuerpo, de 1 a 5 (cuadraditos, no puntos)
function Scale({ value }) {
  const filled = Math.max(0, Math.min(5, Number(value) || 0));
  return (
    <span className="flex gap-1" role="img" aria-label={`${filled} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`h-2.5 w-5 ${n <= filled ? 'bg-terracota' : 'bg-ink/10'}`} />
      ))}
    </span>
  );
}

// "Chocolate, Nuez, Manzana" -> "Chocolate · Nuez · Manzana"
function formatLista(texto) {
  if (!texto) return null;
  return texto
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' · ');
}

function Row({ label, children }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-4 border-b rule py-3.5 text-sm">
      <dt className="eyebrow pt-0.5 text-[10px] text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="shell grid gap-12 pt-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20" aria-hidden>
      <div className="aspect-[4/5] animate-pulse bg-surface" />
      <div className="space-y-5 pt-10">
        <div className="h-3 w-1/4 animate-pulse bg-surface" />
        <div className="h-16 w-3/4 animate-pulse bg-surface" />
        <div className="h-5 w-1/5 animate-pulse bg-surface" />
      </div>
    </div>
  );
}

export default function ProductoDetalle() {
  const { id } = useParams();
  const location = useLocation();
  // Si llegamos desde el catálogo (la tarjeta manda de dónde venía, con
  // categoría/orden), volvemos ahí. Entrando directo por link, a /catalogo.
  const volverA = location.state?.volverA || '/catalogo';
  const [producto, setProducto] = useState(null);
  const [error, setError] = useState(false);
  const [cantidad, setCantidad] = useState(1);
  const [relacionados, setRelacionados] = useState([]);
  const { addItem } = useCart();
  const { openCart } = useCartUI();

  useEffect(() => {
    let alive = true;
    setProducto(null);
    setError(false);
    setCantidad(1);
    productosApi
      .get(id)
      .then((data) => {
        if (!alive) return;
        const item = Array.isArray(data) ? data[0] : (data?.producto ?? data);
        if (item) setProducto(item);
        else setError(true);
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [id]);

  // Relacionados: misma categoría, excluyendo el actual (mismo endpoint de
  // siempre; se filtra en el cliente, igual que en el catálogo).
  useEffect(() => {
    if (!producto) return;
    const categoriaId = producto.categoria_id ?? producto.categoriaId ?? producto.categoria?.id;
    if (categoriaId == null) return;
    let alive = true;
    productosApi
      .list()
      .then((data) => {
        if (!alive) return;
        const lista = Array.isArray(data) ? data : data?.productos ?? [];
        setRelacionados(
          lista
            .filter((p) => {
              const cat = p.categoria_id ?? p.categoriaId ?? p.categoria?.id;
              return String(cat) === String(categoriaId) && String(p.id) !== String(producto.id);
            })
            .slice(0, 8)
        );
      })
      .catch(() => alive && setRelacionados([]));
    return () => {
      alive = false;
    };
  }, [producto]);

  const imagenes = useMemo(() => getProductImages(producto), [producto]);

  if (error) return <ErrorState message="No pudimos cargar este producto." />;
  if (!producto) return <DetailSkeleton />;

  const nombre = producto.nombre ?? producto.name;
  const precio = producto.precio ?? producto.price ?? 0;
  const stock = typeof producto.stock === 'number' ? producto.stock : null;
  const sinStock = stock !== null && stock <= 0;
  const maxCantidad = stock !== null ? Math.max(1, stock) : Infinity;

  const perfilSabor = formatLista(producto.perfil_sabor);
  const presentacion = [producto.peso, producto.formato].filter(Boolean).join(' · ');
  const subtitulo = [producto.tipo, producto.origen].filter(Boolean).join(' de ');

  const fichaFilas = [
    ['Origen', producto.origen],
    ['Tipo', producto.tipo],
    ['Tueste', producto.tueste],
    ['Proceso', producto.proceso],
    ['Variedad', producto.variedad],
    ['Altura', producto.altura],
    ['Peso', producto.peso],
    ['Formato', producto.formato],
  ].filter(([, valor]) => valor);

  const atributos = [
    ['Dulzor', producto.dulzor],
    ['Acidez', producto.acidez],
    ['Cuerpo', producto.cuerpo],
    ['Intensidad', producto.intensidad],
  ].filter(([, v]) => v);
  const tienePreparacion =
    producto.preparacion_recomendada || producto.ratio_recomendado || producto.temperatura_recomendada;

  const agregar = () => {
    if (sinStock) return;
    // Pasamos stock para que el carrito aplique su tope (antes no llegaba).
    addItem({ id: producto.id, nombre, precio, imagen: imagenes[0], stock: producto.stock }, cantidad);
    openCart();
  };

  return (
    <div className="shell pb-28 pt-8 md:pb-40 md:pt-12">
      <Link to={volverA} className="eyebrow link-underline inline-flex items-center gap-2 text-muted hover:text-ink">
        <ArrowLeft size={13} strokeWidth={1.5} /> Volver al catálogo
      </Link>

      <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20">
        <ProductGallery images={imagenes} alt={nombre} />

        {/* Info: sticky en desktop mientras se recorren las fotos */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          {subtitulo && <p className="eyebrow mb-5 text-muted">{subtitulo}</p>}
          <h1 className="display text-[clamp(2.25rem,4.6vw,4.25rem)]">{nombre}</h1>

          <p className="mt-6 flex items-baseline gap-4 text-2xl tabular-nums">
            <span className={sinStock ? 'text-muted' : ''}>{formatPrice(precio)}</span>
            {sinStock && <span className="eyebrow text-terracota">Sin stock</span>}
          </p>

          {(perfilSabor || producto.tueste || presentacion) && (
            <dl className="mt-8 border-t rule">
              {perfilSabor && <Row label="Perfil">{perfilSabor}</Row>}
              {producto.tueste && <Row label="Tueste">{producto.tueste}</Row>}
              {presentacion && <Row label="Presentación">{presentacion}</Row>}
            </dl>
          )}

          <div className="mt-8 flex items-stretch gap-3">
            <div className="flex items-center border border-ink/25" aria-label="Cantidad">
              <button
                type="button"
                onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                disabled={sinStock || cantidad <= 1}
                aria-label="Restar uno"
                className="flex h-14 w-12 items-center justify-center disabled:opacity-30"
              >
                <Minus size={14} strokeWidth={1.5} />
              </button>
              <span className="w-8 text-center tabular-nums" aria-live="polite">
                {cantidad}
              </span>
              <button
                type="button"
                onClick={() => setCantidad((c) => Math.min(maxCantidad, c + 1))}
                disabled={sinStock || cantidad >= maxCantidad}
                aria-label="Sumar uno"
                className="flex h-14 w-12 items-center justify-center disabled:opacity-30"
              >
                <Plus size={14} strokeWidth={1.5} />
              </button>
            </div>

            <button
              type="button"
              onClick={agregar}
              disabled={sinStock}
              className="flex h-14 flex-1 items-center justify-center gap-3 bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-bg transition-colors duration-500 hover:bg-terracota disabled:cursor-not-allowed disabled:bg-ink/25 disabled:hover:bg-ink/25"
            >
              {sinStock ? (
                'Sin stock'
              ) : (
                <>
                  Agregar al carrito <ArrowRight size={14} strokeWidth={1.5} />
                </>
              )}
            </button>
          </div>

          {stock !== null && !sinStock && (
            <p className="eyebrow mt-4 text-[10px] text-muted">{stock} disponibles</p>
          )}

          <ul className="mt-10 space-y-2.5 border-t rule pt-6 text-[13px] text-ink/70">
            <li>Envíos a todo Uruguay</li>
            <li>Tostado en pequeños lotes</li>
            <li>Cambios sin cargo dentro de 5 días</li>
          </ul>
        </div>
      </div>

      {(producto.descripcion || fichaFilas.length > 0 || atributos.length > 0 || tienePreparacion || producto.historia) && (
        <div className="mt-24 grid gap-16 border-t rule pt-14 md:mt-32 md:grid-cols-2 md:gap-24 md:pt-20">
          <div className="space-y-14">
            {producto.descripcion && (
              <Reveal>
                <h2 className="display t-l mb-5">Sobre este café</h2>
                <p className="max-w-md text-[15px] leading-relaxed text-ink/75">{producto.descripcion}</p>
              </Reveal>
            )}
            {producto.historia && (
              <Reveal>
                <h2 className="display t-l mb-5">De dónde viene</h2>
                <p className="max-w-md text-[15px] leading-relaxed text-ink/75">{producto.historia}</p>
              </Reveal>
            )}
            {tienePreparacion && (
              <Reveal>
                <h2 className="display t-l mb-5">Recomendado para</h2>
                {producto.preparacion_recomendada && (
                  <p className="text-[15px]">{formatLista(producto.preparacion_recomendada)}</p>
                )}
                <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-xs text-muted">
                  {producto.ratio_recomendado && (
                    <span>
                      <span className="eyebrow text-[10px]">Ratio · </span>
                      {producto.ratio_recomendado}
                    </span>
                  )}
                  {producto.temperatura_recomendada && (
                    <span>
                      <span className="eyebrow text-[10px]">Temperatura · </span>
                      {producto.temperatura_recomendada}
                    </span>
                  )}
                </div>
              </Reveal>
            )}
          </div>

          <div className="space-y-14">
            {fichaFilas.length > 0 && (
              <Reveal>
                <h2 className="display t-l mb-5">Ficha del café</h2>
                <dl className="border-t rule">
                  {fichaFilas.map(([label, valor]) => (
                    <Row key={label} label={label}>
                      {valor}
                    </Row>
                  ))}
                </dl>
              </Reveal>
            )}
            {atributos.length > 0 && (
              <Reveal>
                <h2 className="display t-l mb-5">Perfil</h2>
                <dl className="border-t rule">
                  {atributos.map(([label, valor]) => (
                    <div key={label} className="flex items-center justify-between border-b rule py-3.5 text-sm">
                      <dt className="eyebrow text-[10px] text-muted">{label}</dt>
                      <dd>
                        <Scale value={valor} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}
          </div>
        </div>
      )}

      {relacionados.length > 0 && (
        <div className="-mx-[var(--gutter)]">
          <ProductCarousel title="También te puede interesar" productos={relacionados} />
        </div>
      )}
    </div>
  );
}