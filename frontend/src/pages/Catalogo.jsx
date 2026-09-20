import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProductos, useCategorias } from '../hooks/useCatalogData';
import ProductGrid, { ProductGridSkeleton } from '../components/ProductGrid';
import Reveal from '../components/Reveal';
import { EmptyState, ErrorState } from '../components/State';

export default function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoriaFiltro = searchParams.get('categoria') ?? '';
  const [orden, setOrden] = useState('relevancia');
  const { data: productos, error } = useProductos();
  const { data: categoriasData } = useCategorias();
  const categorias = categoriasData ?? [];

  const visibles = useMemo(() => {
    let lista = productos ?? [];
    if (categoriaFiltro) {
      lista = lista.filter(
        (p) => String(p.categoria_id ?? p.categoriaId ?? p.categoria?.id) === categoriaFiltro
      );
    }
    if (orden === 'precio-asc') lista = [...lista].sort((a, b) => Number(a.precio ?? 0) - Number(b.precio ?? 0));
    else if (orden === 'precio-desc') lista = [...lista].sort((a, b) => Number(b.precio ?? 0) - Number(a.precio ?? 0));
    return lista;
  }, [productos, categoriaFiltro, orden]);

  // El título es el nombre de la categoría activa (o "Catálogo")
  const categoriaActual = categorias.find((c) => String(c.id) === categoriaFiltro);
  const titulo = categoriaActual?.nombre ?? 'Catálogo';

  const tab = (activo) =>
    `eyebrow nav-link ${activo ? '' : 'text-muted hover:text-ink'}`;

  return (
    <div className="shell pb-28 pt-12 md:pb-40 md:pt-20">
      <p className="eyebrow mb-6 text-muted">
        {productos ? `${visibles.length} ${visibles.length === 1 ? 'producto' : 'productos'}` : '\u00a0'}
      </p>
      <h1 key={titulo} className="display t-mega mb-12 md:mb-20">
        <Reveal as="span" variant="mask" className="block">
          {titulo}
        </Reveal>
      </h1>

      <div className="mb-12 flex items-center gap-8 border-y rule py-4 md:mb-16">
        <div className="no-scrollbar -mx-1 flex flex-1 items-center gap-x-8 overflow-x-auto px-1">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            aria-current={!categoriaFiltro ? 'page' : undefined}
            className={tab(!categoriaFiltro)}
          >
            Todo
          </button>
          {categorias.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSearchParams({ categoria: String(c.id) })}
              aria-current={categoriaFiltro === String(c.id) ? 'page' : undefined}
              className={tab(categoriaFiltro === String(c.id))}
            >
              {c.nombre}
            </button>
          ))}
        </div>

        <label className="flex shrink-0 items-center gap-3">
          <span className="eyebrow hidden text-muted sm:inline">Ordenar</span>
          <select
            value={orden}
            onChange={(e) => setOrden(e.target.value)}
            className="cursor-pointer bg-transparent py-1 text-[13px] outline-none"
          >
            <option value="relevancia">Relevancia</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
          </select>
        </label>
      </div>

      {error && <ErrorState message="No pudimos cargar los productos. Verificá que el backend esté corriendo." />}
      {!error && productos === null && <ProductGridSkeleton />}
      {productos !== null && visibles.length === 0 && (
        <EmptyState title="No encontramos productos" hint="Probá con otra categoría." />
      )}
      {/* key: al cambiar de categoría la grilla se re-monta y vuelve a entrar suave */}
      {visibles.length > 0 && <ProductGrid key={`${categoriaFiltro}-${orden}`} productos={visibles} />}
    </div>
  );
}