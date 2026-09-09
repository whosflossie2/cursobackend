import AdminCrudTable from './AdminCrudTable';
import { clientesApi } from '../../api/resources';

export default function ClientesAdmin() {
  return (
    <AdminCrudTable
      title="Clientes"
      api={clientesApi}
      columns={[
        { key: 'nombre', label: 'Nombre' },
        { key: 'email', label: 'Email' },
        { key: 'telefono', label: 'Teléfono' },
        { key: 'direccion', label: 'Dirección' },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'email', label: 'Email', required: true },
        { name: 'telefono', label: 'Teléfono' },
        { name: 'direccion', label: 'Dirección' },
      ]}
      emptyItem={{ nombre: '', email: '', telefono: '', direccion: '' }}
    />
  );
}