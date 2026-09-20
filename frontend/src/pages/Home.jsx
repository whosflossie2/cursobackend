import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useProductos } from '../hooks/useCatalogData';
import Hero from '../components/Hero';
import ProductGrid, { ProductGridSkeleton } from '../components/ProductGrid';
import EditorialSection from '../components/EditorialSection';
import FeatureSection from '../components/FeatureSection';
import Reveal from '../components/Reveal';
import CuponPopup from '../components/CuponPopup';
import { EmptyState, ErrorState } from '../components/State';
import { VALORES, FEATURES } from '../content/home';

export default function Home() {
  const { data: productos, error } = useProductos();

  // "Nuevos ingresos": los últimos productos cargados (no hay fecha de alta
  // en la base, así que el id más alto = el más reciente).
  const nuevos = useMemo(
    () => (productos ? [...productos].sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 8) : []),
    [productos]
  );

  return (
    <div>
      <CuponPopup />
      <Hero />

      <section className="section-y pb-0">
        <div className="shell">
          <div className="mb-10 flex items-end justify-between gap-6 md:mb-14">
            <Reveal as="h2" variant="mask" className="display t-l">
              Nuevos ingresos
            </Reveal>
            <Link to="/catalogo" className="eyebrow link-underline shrink-0">
              Ver todo
            </Link>
          </div>

          {error && <ErrorState message="No pudimos cargar los productos. Verificá que el backend esté corriendo." />}
          {!error && productos === null && <ProductGridSkeleton />}
          {productos && productos.length === 0 && (
            <EmptyState title="Todavía no hay productos cargados" hint="Agregalos desde el panel admin." />
          )}
          {nuevos.length > 0 && <ProductGrid productos={nuevos} />}
        </div>
      </section>

      <EditorialSection eyebrow="Por qué TERRA" items={VALORES} />

      {FEATURES.map((f) => (
        <FeatureSection key={f.title} {...f} />
      ))}
    </div>
  );
}