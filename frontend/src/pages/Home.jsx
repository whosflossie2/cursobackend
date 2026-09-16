import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productosApi } from '../api/resources';
import ProductCard from '../components/ProductCard';
import { Loader, EmptyState, ErrorState } from '../components/State';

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
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-5 pt-8 md:pt-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-4 border-b-[3px] border-blue-600">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-8">
            <h1 className="font-display text-ink text-4xl md:text-6xl leading-tight tracking-tight max-w-xl">
              el origen, sin atajos
            </h1>
            <p className="text-sm md:text-base text-muted max-w-xs">
              Granos seleccionados en finca, tostados en pequeños lotes.
            </p>
          </div>

          <Link
            to="/catalogo"
            className="text-xs uppercase tracking-widest link-underline whitespace-nowrap"
          >
            Ver catálogo
          </Link>
        </div>

        <div className="mt-8 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1638202507802-5a9cbc750b0a?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt="Cafetal y granos de café de origen"
            className="w-full h-[420px] md:h-[560px] object-cover"
          />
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