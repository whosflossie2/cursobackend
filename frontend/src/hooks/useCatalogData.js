import { useEffect, useState } from 'react';
import { productosApi, categoriasApi, navItemsApi } from '../api/resources';

// Los endpoints devuelven 204 (sin cuerpo) cuando no hay registros, así que
// cualquier cosa que no sea un array se trata como lista vacía.
const asList = (data, key) => (Array.isArray(data) ? data : data?.[key] ?? []);

function useList(fetcher, key) {
  const [state, setState] = useState({ data: null, error: false });
  useEffect(() => {
    let alive = true;
    fetcher()
      .then((d) => alive && setState({ data: asList(d, key), error: false }))
      .catch(() => alive && setState({ data: null, error: true }));
    return () => {
      alive = false;
    };
  }, [fetcher, key]);
  return state;
}

// data === null mientras carga (y error === false); si falla, error === true.
export const useProductos = () => useList(productosApi.list, 'productos');
export const useCategorias = () => useList(categoriasApi.list, 'categorias');
export const useNavItems = () => useList(navItemsApi.list, 'items');