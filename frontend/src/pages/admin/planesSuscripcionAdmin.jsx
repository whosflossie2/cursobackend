import AdminCrudTable from './AdminCrudTable';
import { planesSuscripcionApi } from '../../api/resources';
import { formatPrice } from '../../utils/format';

const FRECUENCIAS = [
  { value: 'semanal', label: 'Semanal' },
  { value: 'quincenal', label: 'Quincenal' },
  { value: 'mensual', label: 'Mensual' },
];

// planesSuscripcionApi.list() trae solo los activos (es el que usa la
// tienda pública) — acá en el admin necesitamos ver también los
// inactivos para poder reactivarlos, así que armamos un wrapper que usa
// /planes-suscripcion/todos para listar, pero el resto de las acciones
// (crear/editar/desactivar) son las mismas.
const apiAdmin = {
  list: planesSuscripcionApi.listTodos,
  create: planesSuscripcionApi.create,
  update: planesSuscripcionApi.update,
  remove: planesSuscripcionApi.remove, // baja lógica: pone activo = 0
};

export default function PlanesSuscripcionAdmin() {
  return (
    <AdminCrudTable
      title="Planes de suscripción"
      api={apiAdmin}
      columns={[
        { key: 'nombre', label: 'Nombre' },
        {
          key: 'frecuencia',
          label: 'Frecuencia',
          render: (r) => FRECUENCIAS.find((f) => f.value === r.frecuencia)?.label ?? r.frecuencia,
        },
        { key: 'gramos', label: 'Gramos' },
        { key: 'precio', label: 'Precio', render: (r) => formatPrice(r.precio) },
        {
          key: 'activo',
          label: 'Estado',
          render: (r) =>
            Number(r.activo) === 1 ? (
              <span className="text-xs px-2 py-1 bg-green-500/20 text-green-700 rounded">Activo</span>
            ) : (
              <span className="text-xs px-2 py-1 bg-red-500/20 text-red-700 rounded">Inactivo</span>
            ),
        },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true },
        {
          name: 'frecuencia',
          label: 'Frecuencia de entrega',
          type: 'select',
          required: true,
          options: FRECUENCIAS,
        },
        { name: 'gramos', label: 'Gramos por entrega', type: 'number', required: true },
        { name: 'precio', label: 'Precio', type: 'number', required: true },
        { name: 'descripcion', label: 'Descripción', type: 'textarea' },
        {
          name: 'activo',
          label: 'Estado',
          type: 'select',
          options: [
            { value: '1', label: 'Activo (visible en la tienda)' },
            { value: '0', label: 'Inactivo' },
          ],
        },
      ]}
      emptyItem={{ nombre: '', frecuencia: '', gramos: '', precio: '', descripcion: '', activo: '1' }}
    />
  );
}