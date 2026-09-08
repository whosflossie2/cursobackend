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
      <section className="max-w-7xl mx-auto px-5 pt-10 md:pt-16">
        <div className="relative bg-primary text-bg overflow-hidden">
          <div className="grid md:grid-cols-2">
            <div className="p-10 md:p-16 flex flex-col justify-center">
              <span className="text-xs uppercase tracking-[0.2em] text-bg/70 mb-4">
                Cafés de origen
              </span>
              <h1 className="font-display text-4xl md:text-5xl leading-tight mb-5">
                Del cafetal a tu taza, sin escalas de más.
              </h1>
              <p className="text-bg/80 text-sm md:text-base max-w-sm mb-8">
                Granos seleccionados directamente en finca, tostados en
                pequeños lotes para conservar el perfil de cada origen.
              </p>
              <Link
                to="/catalogo"
                className="inline-block w-max bg-bg text-ink text-xs uppercase tracking-widest px-6 py-3 hover:opacity-90 transition"
              >
                Ver cafés
              </Link>
            </div>
            <div className="hidden md:block relative min-h-[420px] bg-[#2C3529]">
              <img
                src="/hero-coffee.jpg"
                alt="Granos de café recién tostados"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </div>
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
    </div>
  );
}