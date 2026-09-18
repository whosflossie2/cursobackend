import { useEffect, useState } from 'react';
import AdminCrudTable from './AdminCrudTable';
import { entradaMercaderiaApi, productosApi } from '../../api/resources';

export default function EntradaMercaderiaAdmin() {
  const [productos, setProductos] = useState([]);

  useEffect(() => {
    productosApi
      .list()
      .then((data) => setProductos(Array.isArray(data) ? data : data?.productos ?? []))
      .catch(() => setProductos([]));
  }, []);

  return (
    <AdminCrudTable
      title="Entrada de mercadería"
      api={entradaMercaderiaApi}
      columns={[
        {
          key: 'producto_id',
          label: 'Producto',
          render: (r) => productos.find((p) => p.id === r.producto_id)?.nombre ?? r.producto_id,
        },
        { key: 'proveedor', label: 'Distribuidor', render: (r) => r.proveedor || '—' },
        { key: 'cantidad', label: 'Cantidad' },
        { key: 'costo', label: 'Costo' },
        {
          key: 'fecha',
          label: 'Fecha',
          render: (r) => (r.fecha ? new Date(r.fecha).toLocaleDateString('es-UY') : '—'),
        },
      ]}
      fields={[
        {
          name: 'producto_id',
          label: 'Producto',
          type: 'select',
          required: true,
          options: productos.map((p) => ({ value: p.id, label: p.nombre })),
        },
        { name: 'proveedor', label: 'Distribuidor / proveedor', type: 'text', required: true },
        { name: 'cantidad', label: 'Cantidad', type: 'number', required: true },
        { name: 'costo', label: 'Costo', type: 'number', required: true },
        { name: 'fecha', label: 'Fecha', type: 'date', required: true },
      ]}
      emptyItem={{ producto_id: '', proveedor: '', cantidad: '', costo: '', fecha: '' }}
    />
  );
}