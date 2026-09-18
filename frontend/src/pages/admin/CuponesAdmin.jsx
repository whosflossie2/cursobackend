import AdminCrudTable from './AdminCrudTable';
import { cuponesApi } from '../../api/resources';
import { formatPrice } from '../../utils/format';

export default function CuponesAdmin() {
  return (
    <AdminCrudTable
      title="Cupones"
      api={cuponesApi}
      columns={[
        { key: 'codigo', label: 'Código' },
        {
          key: 'tipo_descuento',
          label: 'Tipo',
          render: (row) => (row.tipo_descuento === 'porcentaje' ? 'Porcentaje' : 'Monto fijo'),
        },
        {
          key: 'valor',
          label: 'Valor',
          render: (row) => (row.tipo_descuento === 'porcentaje' ? `${row.valor}%` : formatPrice(row.valor)),
        },
        {
          key: 'fecha_vencimiento',
          label: 'Vence',
          render: (row) => (row.fecha_vencimiento ? String(row.fecha_vencimiento).slice(0, 10) : 'Sin vencimiento'),
        },
        {
          key: 'activo',
          label: 'Estado',
          render: (row) => (Number(row.activo) ? 'Activo' : 'Desactivado'),
        },
      ]}
      fields={[
        { name: 'codigo', label: 'Código (ej: BIENVENIDA10)', required: true },
        {
          name: 'tipo_descuento',
          label: 'Tipo de descuento',
          type: 'select',
          required: true,
          options: [
            { value: 'porcentaje', label: 'Porcentaje (%)' },
            { value: 'monto_fijo', label: 'Monto fijo ($)' },
          ],
        },
        { name: 'valor', label: 'Valor', type: 'number', required: true },
        { name: 'fecha_vencimiento', label: 'Fecha de vencimiento (opcional)', type: 'date' },
        {
          name: 'activo',
          label: 'Estado',
          type: 'select',
          required: true,
          options: [
            { value: 1, label: 'Activo' },
            { value: 0, label: 'Desactivado' },
          ],
        },
      ]}
      emptyItem={{ codigo: '', tipo_descuento: 'porcentaje', valor: '', fecha_vencimiento: '', activo: 1 }}
    />
  );
}