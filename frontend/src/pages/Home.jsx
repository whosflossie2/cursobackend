import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productosApi } from '../api/resources';
import ProductCard from '../components/ProductCard';
import { Loader, EmptyState, ErrorState } from '../components/State';
import CuponPopup from '../components/CuponPopup';

export default function Home() {
  const [productos, setProductos] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    productosApi
      .list()
      .then((data) => setProductos(Array.isArray(data) ? data : data?.productos ?? []))
      .catch(() => setError(true));
  }, []);

  return (
    <div>
      <CuponPopup />

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-5 pt-8 md:pt-10 grid md:grid-cols-2">
        <div className="min-h-[320px] md:min-h-[500px]">
          <img
            src="https://images.unsplash.com/photo-1721152241629-d1c9b74be37a?q=90&w=2400&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt="el origen, sin atajos"
            className="w-full h-full object-cover object-bottom"
          />
        </div>

        <div className="bg-[#A6552F] flex flex-col items-start justify-center px-10 md:px-12 py-16 md:py-0 min-h-[320px] md:min-h-[500px]">
          <h1 className="font-display text-bg text-4xl md:text-5xl leading-tight tracking-tight uppercase max-w-xl">
            el origen, sin atajos
          </h1>
          <p className="mt-6 text-sm md:text-base text-bg/80 max-w-xs">
            Granos seleccionados en finca, tostados en pequeños lotes.
          </p>

          <Link
            to="/catalogo"
            className="mt-10 text-xs uppercase tracking-[0.2em] text-bg border-b border-bg/70 pb-1 hover:border-bg transition-colors"
          >
            Ver catálogo
          </Link>
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-7xl mx-auto px-5 mt-20">
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-display text-2xl">Nuevos ingresos</h2>
          <Link to="/catalogo" className="text-xs uppercase tracking-wide link-underline">
            Ver todo
          </Link>
        </div>

        {error && <ErrorState message="No pudimos cargar los productos. Verificá que el backend esté corriendo." />}
        {!error && productos === null && <Loader />}
        {productos && productos.length === 0 && (
          <EmptyState title="Todavía no hay productos cargados" hint="Agregalos desde el panel admin." />
        )}
        {productos && productos.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
            {productos.slice(0, 8).map((p) => (
              <ProductCard key={p.id} producto={p} />
            ))}
          </div>
        )}
      </section>

      {/* Value props */}
      <section className="max-w-7xl mx-auto px-5 mt-24 grid sm:grid-cols-3 gap-8 text-center border-t hairline pt-14">
        <div>
          <h3 className="font-display text-lg mb-2">Tueste reciente</h3>
          <p className="text-sm text-muted">Tostamos en pequeños lotes cada semana, nunca stock viejo.</p>
        </div>
        <div>
          <h3 className="font-display text-lg mb-2">Trazabilidad de origen</h3>
          <p className="text-sm text-muted">Sabés de qué finca y país viene cada café que tomás.</p>
        </div>
        <div>
          <h3 className="font-display text-lg mb-2">Envíos a todo el país</h3>
          <p className="text-sm text-muted">Gratis en compras superiores a $3.000.</p>
        </div>
      </section>

      {/* Split banner */}
      <section className="max-w-7xl mx-auto px-5 mt-24 grid md:grid-cols-2">
        <div className="bg-[#A6552F] flex items-center px-10 md:px-12 py-16 md:py-0 min-h-[240px] md:min-h-[380px]">
          <h2 className="font-display text-bg text-2xl md:text-3xl tracking-wide uppercase max-w-xs">
            Sabor limpio y equilibrado
          </h2>
        </div>
        <div className="min-h-[240px] md:min-h-[380px]">
          <img
            src="https://images.unsplash.com/photo-1662559100586-59d3ca30a7e8?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt="Finca de café en la selva"
            className="w-full h-full object-cover"
          />
        </div>
      </section>
    </div>
  );
}