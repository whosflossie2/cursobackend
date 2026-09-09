import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { productosApi } from '../api/resources';
import ProductImage from '../components/ProductImage';
import { formatPrice, toImageUrl } from '../utils/format';
import { useCart } from '../context/CartContext';
import { Loader, ErrorState } from '../components/State';

// Puntitos de intensidad/dulzor/acidez/cuerpo, de 1 a 5
function Dots({ value }) {
  const filled = Math.max(0, Math.min(5, Number(value) || 0));
  return (
    <span className="tracking-widest text-accent" aria-label={`${filled} de 5`}>
      {'●'.repeat(filled)}
      <span className="text-line">{'○'.repeat(5 - filled)}</span>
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

export default function ProductoDetalle() {
  const { id } = useParams();
  const location = useLocation();
  // Si llegamos acá desde el catálogo (ProductCard nos manda de dónde
  // venía, con categoría/orden y todo), volvemos ahí. Si alguien entra
  // directo a este link (compartido, favoritos, etc.), no hay ese estado
  // y caemos en /catalogo a secas.
  const volverA = location.state?.volverA || '/catalogo';
  const [producto, setProducto] = useState(null);
  const [error, setError] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const [imagenActiva, setImagenActiva] = useState(0);
  const { addItem } = useCart();

  useEffect(() => {
    productosApi
      .get(id)
      .then((data) => {
        const item = Array.isArray(data) ? data[0] : (data?.producto ?? data);
        setProducto(item);
      })
      .catch(() => setError(true));
  }, [id]);

  if (error) return <ErrorState message="No pudimos cargar este producto." />;
  if (!producto) return <Loader />;

  const nombre = producto.nombre ?? producto.name;
  const precio = producto.precio ?? producto.price ?? 0;
  const imagenesLista = producto.imagenes ?? producto.productos_imagenes ?? [];
  const imagen = toImageUrl(imagenesLista[imagenActiva]?.url ?? producto.imagen);

  const perfilSabor = formatLista(producto.perfil_sabor);
  const presentacion = [producto.peso, producto.formato].filter(Boolean).join(' · ');

  // Filas de la ficha técnica: solo se muestran las que tengan datos cargados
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

  const tieneAtributos = producto.dulzor || producto.acidez || producto.cuerpo;
  const tienePreparacion =
    producto.preparacion_recomendada || producto.ratio_recomendado || producto.temperatura_recomendada;

  return (
    <div className="max-w-7xl mx-auto px-5 py-12">
      <Link to={volverA} className="text-xs uppercase tracking-wide link-underline">
        ← Volver al catálogo
      </Link>

      <div className="grid md:grid-cols-2 gap-12 mt-6">
        <div>
          <ProductImage src={imagen} alt={nombre} className="w-full aspect-[4/5] object-cover bg-surface" />
          {imagenesLista.length > 1 && (
            <div className="flex gap-2 mt-3">
              {imagenesLista.map((img, i) => (
                <button
                  key={img.id ?? i}
                  onClick={() => setImagenActiva(i)}
                  className={`w-16 h-16 border hairline overflow-hidden ${i === imagenActiva ? 'ring-2 ring-primary' : 'opacity-70 hover:opacity-100'}`}
                >
                  <ProductImage src={toImageUrl(img.url)} alt={`${nombre} ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="max-w-md">
          <h1 className="font-display text-3xl mb-1">{nombre}</h1>
          {(producto.tipo || producto.origen) && (
            <p className="text-sm text-muted italic mb-4">
              {[producto.tipo, producto.origen].filter(Boolean).join(' de ')}
            </p>
          )}

          <p className="text-xl mb-5">{formatPrice(precio)}</p>

          {/* Datos rápidos: perfil, tueste, presentación */}
          {(perfilSabor || producto.tueste || presentacion) && (
            <div className="space-y-2 mb-6 text-sm">
              {perfilSabor && (
                <p>
                  <span className="text-muted uppercase text-xs tracking-wide">Perfil de sabor · </span>
                  {perfilSabor}
                </p>
              )}
              {producto.tueste && (
                <p>
                  <span className="text-muted uppercase text-xs tracking-wide">Tueste · </span>
                  {producto.tueste}
                </p>
              )}
              {presentacion && (
                <p>
                  <span className="text-muted uppercase text-xs tracking-wide">Presentación · </span>
                  {presentacion}
                </p>
              )}
            </div>
          )}

          <div className="flex items-center gap-4 mb-6">
            <label className="text-xs uppercase tracking-wide text-muted">Cantidad</label>
            <div className="flex items-center border hairline">
              <button
                className="px-3 py-1.5"
                onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                aria-label="Restar"
              >
                −
              </button>
              <span className="px-4">{cantidad}</span>
              <button
                className="px-3 py-1.5"
                onClick={() => setCantidad((c) => c + 1)}
                aria-label="Sumar"
              >
                +
              </button>
            </div>
          </div>

          <button
            onClick={() => {
              addItem({ id: producto.id, nombre, precio, imagen }, cantidad);
              setAgregado(true);
              setTimeout(() => setAgregado(false), 2000);
            }}
            className={`w-full text-xs uppercase tracking-widest py-4 transition-all flex items-center justify-center gap-2 ${
              agregado ? 'bg-primary-dark' : 'bg-primary hover:opacity-90'
            } text-bg`}
          >
            {agregado ? (
              <>
                <span className="animate-pop-in">✓</span>
                Agregado
              </>
            ) : (
              'Agregar al carrito'
            )}
          </button>

          {typeof producto.stock === 'number' && (
            <p className="text-xs text-muted mt-4">
              {producto.stock > 0 ? `${producto.stock} disponibles` : 'Sin stock'}
            </p>
          )}

          {/* Beneficios de compra */}
          <ul className="mt-8 pt-6 border-t hairline space-y-2 text-xs text-muted">
            <li>✓ Envíos a todo Uruguay</li>
            <li>✓ Tostado en pequeños lotes</li>
            <li>✓ Cambios sin cargo dentro de 5 días</li>
          </ul>
        </div>
      </div>

      {/* Descripción, ficha técnica, atributos, preparación e historia */}
      {(producto.descripcion ||
        fichaFilas.length > 0 ||
        tieneAtributos ||
        tienePreparacion ||
        producto.historia) && (
        <div className="grid md:grid-cols-2 gap-12 mt-16 pt-12 border-t hairline">
          <div className="space-y-10">
            {producto.descripcion && (
              <div>
                <h2 className="font-display text-xl mb-3">Sobre {nombre}</h2>
                <p className="text-sm text-muted leading-relaxed">{producto.descripcion}</p>
              </div>
            )}

            {producto.historia && (
              <div>
                <h2 className="font-display text-xl mb-3">De dónde viene</h2>
                <p className="text-sm text-muted leading-relaxed">{producto.historia}</p>
              </div>
            )}

            {tienePreparacion && (
              <div>
                <h2 className="font-display text-xl mb-3">Recomendado para</h2>
                {producto.preparacion_recomendada && (
                  <p className="text-sm mb-2">☕ {formatLista(producto.preparacion_recomendada)}</p>
                )}
                <div className="flex gap-6 text-xs text-muted mt-3">
                  {producto.ratio_recomendado && (
                    <span>
                      <span className="uppercase tracking-wide">Ratio · </span>
                      {producto.ratio_recomendado}
                    </span>
                  )}
                  {producto.temperatura_recomendada && (
                    <span>
                      <span className="uppercase tracking-wide">Temperatura · </span>
                      {producto.temperatura_recomendada}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-10">
            {fichaFilas.length > 0 && (
              <div>
                <h2 className="font-display text-xl mb-3">Ficha del café</h2>
                <table className="w-full text-sm">
                  <tbody>
                    {fichaFilas.map(([label, valor]) => (
                      <tr key={label} className="border-b hairline last:border-0">
                        <td className="py-2 pr-4 text-muted w-1/3">{label}</td>
                        <td className="py-2">{valor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tieneAtributos && (
              <div>
                <h2 className="font-display text-xl mb-3">Perfil</h2>
                <div className="space-y-2 text-sm">
                  {producto.dulzor && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Dulzor</span>
                      <Dots value={producto.dulzor} />
                    </div>
                  )}
                  {producto.acidez && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Acidez</span>
                      <Dots value={producto.acidez} />
                    </div>
                  )}
                  {producto.cuerpo && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Cuerpo</span>
                      <Dots value={producto.cuerpo} />
                    </div>
                  )}
                  {producto.intensidad && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Intensidad</span>
                      <Dots value={producto.intensidad} />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}