import { useEffect, useState } from 'react';
import AdminCrudTable from './AdminCrudTable';
import { productosApi, categoriasApi } from '../../api/resources';
import { formatPrice } from '../../utils/format';

export default function ProductosAdmin() {
  const [categorias, setCategorias] = useState([]);

  useEffect(() => {
    categoriasApi
      .list()
      .then((data) => setCategorias(Array.isArray(data) ? data : data?.categorias ?? []))
      .catch(() => setCategorias([]));
  }, []);

  return (
    <AdminCrudTable
      title="Productos"
      api={productosApi}
      columns={[
        { key: 'nombre', label: 'Nombre' },
        { key: 'precio', label: 'Precio', render: (r) => formatPrice(r.precio) },
        { key: 'stock', label: 'Stock' },
        {
          key: 'categoria_id',
          label: 'Categoría',
          render: (r) => categorias.find((c) => c.id === r.categoria_id)?.nombre ?? r.categoria_id,
        },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'precio', label: 'Precio', type: 'number', required: true },
        { name: 'stock', label: 'Stock', type: 'number', required: true },
        {
          name: 'categoria_id',
          label: 'Categoría',
          type: 'select',
          required: true,
          options: categorias.map((c) => ({ value: c.id, label: c.nombre })),
        },
        {
          name: 'pais_id',
          label: 'País de origen (ID de tu tabla "paises" en phpMyAdmin)',
          type: 'number',
          required: true,
        },
      ]}
      emptyItem={{ nombre: '', precio: '', stock: '', categoria_id: '', pais_id: '' }}
    />
  );
}
