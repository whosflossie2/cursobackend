import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import { formatPrice } from '../utils/format';

export default function OrderSummary({
  items,
  subtotal,
  envio,
  descuento = 0,
  cuponCodigo,
  total,
  editHref,
  title = 'Tu pedido',
  editLabel = 'Editar carrito',
}) {
  return (
    <aside className="bg-surface px-6 py-6 h-max md:sticky md:top-24">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xs uppercase tracking-widest text-muted">{title}</h2>
        {editHref && (
          <Link to={editHref} className="text-xs link-underline">
            {editLabel}
          </Link>
        )}
      </div>

      <div className="divide-y hairline border-t border-b hairline mb-5">
        {items.map((item) => (
          <div key={item.id} className="flex gap-3 py-4 items-center">
            <ProductImage
              src={item.imagen}
              alt={item.nombre}
              className="w-14 h-16 object-cover bg-bg shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm truncate">{item.nombre}</p>
              <p className="text-xs text-muted">Cantidad {item.cantidad}</p>
            </div>
            <p className="text-sm whitespace-nowrap">{formatPrice(item.precio * item.cantidad)}</p>
          </div>
        ))}
      </div>

      <div className="text-sm space-y-2">
        <div className="flex justify-between text-muted">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {descuento > 0 && (
          <div className="flex justify-between text-accent">
            <span>Descuento {cuponCodigo ? `(${cuponCodigo})` : ''}</span>
            <span>-{formatPrice(descuento)}</span>
          </div>
        )}
        <div className="flex justify-between text-muted">
          <span>Envío</span>
          <span>
            {envio === null ? 'Se calcula al elegir departamento' : envio === 0 ? 'Gratis' : formatPrice(envio)}
          </span>
        </div>
        <div className="flex justify-between font-display text-lg pt-3 mt-1 border-t hairline text-ink">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>
    </aside>
  );
}