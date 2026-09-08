import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import { formatPrice } from '../utils/format';
import { useCart } from '../context/CartContext';

export default function ProductCard({ producto }) {
  const { addItem } = useCart();
  const [agregado, setAgregado] = useState(false);
  const nombre = producto.nombre ?? producto.name ?? 'Producto';
  const precio = producto.precio ?? producto.price ?? 0;
  const precioAnterior = producto.precio_anterior ?? producto.precioAnterior;
  const imagen =
    producto.imagen ?? producto.imagenes?.[0]?.url ?? producto.productos_imagenes?.[0]?.url;
  const enOferta = precioAnterior && Number(precioAnterior) > Number(precio);

  return (
    <div className="group">
      <Link to={`/productos/${producto.id}`} className="block relative overflow-hidden bg-surface">
        <ProductImage
          src={imagen}
          alt={nombre}
          className="w-full aspect-[4/5] object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {enOferta && (
          <span className="absolute top-3 left-3 bg-accent text-white text-[10px] uppercase tracking-wide px-2 py-1">
            Oferta
          </span>
        )}
        <button
          onClick={(e) => {
            e.preventDefault();
            addItem({ id: producto.id, nombre, precio, imagen }, 1);
            setAgregado(true);
            setTimeout(() => setAgregado(false), 1200);
          }}
          className={`absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-all duration-300 text-xs uppercase tracking-wide py-3 flex items-center justify-center gap-2 ${
            agregado ? 'bg-primary text-bg translate-y-0' : 'bg-ink/90 text-bg'
          }`}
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
      </Link>
      <div className="mt-3 text-sm">
        <Link to={`/productos/${producto.id}`} className="hover:opacity-70 line-clamp-2">
          {nombre}
        </Link>
        <div className="mt-1 flex items-center gap-2">
          <span className={enOferta ? 'text-accent' : ''}>{formatPrice(precio)}</span>
          {enOferta && (
            <span className="text-muted line-through text-xs">{formatPrice(precioAnterior)}</span>
          )}
        </div>
      </div>
    </div>
  );
}