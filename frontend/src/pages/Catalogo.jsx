import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productosApi, categoriasApi } from '../api/resources';
import ProductCard from '../components/ProductCard';
import { Loader, EmptyState, ErrorState } from '../components/State';

export default function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoriaFiltro = searchParams.get('categoria') ?? '';
  const [productos, setProductos] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [error, setError] = useState(null);
  const [orden, setOrden] = useState('relevancia');

  useEffect(() => {
    productosApi
      .list()
      .then((data) => setProductos(Array.isArray(data) ? data : data?.productos ?? []))
      .catch(() => setError(true));
    categoriasApi
      .list()
      .then((data) => setCategorias(Array.isArray(data) ? data : data?.categorias ?? []))
      .catch(() => setCategorias([]));
  }, []);

  const visibles = useMemo(() => {
    let lista = productos ?? [];
    if (categoriaFiltro) {
      lista = lista.filter(
        (p) => String(p.categoria_id ?? p.categoriaId ?? p.categoria?.id) === categoriaFiltro
      );
    }
    if (orden === 'precio-asc') {
      lista = [...lista].sort((a, b) => (a.precio ?? 0) - (b.precio ?? 0));
    } else if (orden === 'precio-desc') {
      lista = [...lista].sort((a, b) => (b.precio ?? 0) - (a.precio ?? 0));
    }
    return lista;
  }, [productos, categoriaFiltro, orden]);

  return (
    <div className="max-w-7xl mx-auto px-5 py-12">
      <h1 className="font-display text-3xl mb-8">Catálogo</h1>

      <div className="flex flex-wrap items-center gap-3 mb-10 text-xs uppercase tracking-wide">
        <button
          onClick={() => setSearchParams({})}
          className={`px-3 py-1.5 border hairline ${!categoriaFiltro ? 'bg-ink text-bg' : ''}`}
        >
          Todo
        </button>
        {categorias.map((c) => (
          <button
            key={c.id}
            onClick={() => setSearchParams({ categoria: String(c.id) })}
            className={`px-3 py-1.5 border hairline ${
              categoriaFiltro === String(c.id) ? 'bg-ink text-bg' : ''
            }`}
          >
            {c.nombre}
          </button>
        ))}

        <select
          value={orden}
          onChange={(e) => setOrden(e.target.value)}
          className="ml-auto bg-surface border hairline px-3 py-1.5 normal-case"
        >
          <option value="relevancia">Relevancia</option>
          <option value="precio-asc">Precio: menor a mayor</option>
          <option value="precio-desc">Precio: mayor a menor</option>
        </select>
      </div>

      {error && <ErrorState message="No pudimos cargar los productos. Verificá que el backend esté corriendo." />}
      {!error && productos === null && <Loader />}
      {visibles && visibles.length === 0 && productos !== null && (
        <EmptyState title="No encontramos productos" hint="Probá con otra categoría." />
      )}
      {visibles.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
          {visibles.map((p) => (
            <ProductCard key={p.id} producto={p} />
          ))}
        </div>
      )}
    </div>
  );
}
