import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ProductImage from './ProductImage';
import { formatPrice } from '../utils/format';
import { getProductImages } from '../utils/images';
import { useCart } from '../context/CartContext';

const CARD_WIDTHS = [360, 560, 800];
const CARD_SIZES = '(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw';

// Tarjeta editorial: la foto es la protagonista. Sin borde, sin sombra, sin
// radio. Hover (solo en dispositivos con hover): zoom muy sutil y, si el
// producto tiene una segunda foto, cross-fade hacia ella.
export default function ProductCard({ producto, priority = false }) {
  const { addItem } = useCart();
  const location = useLocation();
  const [agregado, setAgregado] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const nombre = producto.nombre ?? producto.name ?? 'Producto';
  const precio = producto.precio ?? producto.price ?? 0;
  const precioAnterior = producto.precio_anterior ?? producto.precioAnterior;
  const enOferta = precioAnterior && Number(precioAnterior) > Number(precio);
  const sinStock = typeof producto.stock === 'number' && producto.stock <= 0;
  const [imagen, imagenSecundaria] = getProductImages(producto);

  // De dónde venimos (con categoría/orden), para que "Volver al catálogo"
  // en la ficha deje exactamente donde estábamos.
  const volverA = location.pathname + location.search;
  const detalle = { pathname: `/productos/${producto.id}` };

  const agregar = () => {
    if (sinStock) return;
    addItem({ id: producto.id, nombre, precio, imagen, stock: producto.stock }, 1);
    setAgregado(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAgregado(false), 1400);
  };

  return (
    <article className="card group" data-soldout={sinStock}>
      <Link to={detalle} state={{ volverA }} className="card-media block" aria-label={nombre} tabIndex={-1}>
        <ProductImage
          src={imagen}
          alt={nombre}
          widths={CARD_WIDTHS}
          sizes={CARD_SIZES}
          eager={priority}
          className={`img-1 ${imagenSecundaria ? 'has-2' : ''}`}
        />
        {imagenSecundaria && (
          <ProductImage
            src={imagenSecundaria}
            alt=""
            widths={CARD_WIDTHS}
            sizes={CARD_SIZES}
            className="img-2"
            aria-hidden
          />
        )}
      </Link>

      <div className="mt-4">
        <h3 className="text-[13px] leading-snug">
          <Link to={detalle} state={{ volverA }} className="line-clamp-2 transition-opacity duration-500 hover:opacity-60">
            {nombre}
          </Link>
        </h3>
        {producto.origen && <p className="eyebrow mt-1.5 line-clamp-1 text-[10px] text-muted">{producto.origen}</p>}

        <div className="mt-2.5 flex items-baseline justify-between gap-3">
          <p className="flex items-baseline gap-2 text-[13px] tabular-nums">
            <span className={sinStock ? 'text-muted' : enOferta ? 'text-accent' : ''}>{formatPrice(precio)}</span>
            {enOferta && <span className="text-xs text-muted line-through">{formatPrice(precioAnterior)}</span>}
          </p>

          {sinStock ? (
            <span className="eyebrow text-[10px] text-terracota">Sin stock</span>
          ) : (
            <button
              type="button"
              onClick={agregar}
              aria-label={`Agregar ${nombre} al carrito`}
              className="eyebrow link-underline text-[10px] text-ink/70 transition-colors hover:text-ink"
            >
              {agregado ? 'Agregado ✓' : 'Agregar +'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}