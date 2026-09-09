import AdminCrudTable from './AdminCrudTable';
import { categoriasApi } from '../../api/resources';

export default function CategoriasAdmin() {
  return (
    <AdminCrudTable
      title="Categorías"
      api={categoriasApi}
      columns={[{ key: 'nombre', label: 'Nombre' }]}
      fields={[{ name: 'nombre', label: 'Nombre', required: true }]}
      emptyItem={{ nombre: '' }}
    />
  );
}