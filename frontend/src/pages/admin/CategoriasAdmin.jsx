import AdminCrudTable from './AdminCrudTable';
import { categoriasApi } from '../../api/resources';

export default function CategoriasAdmin() {
  return (
    <div>
      <div className="border border-accent/40 bg-accent-soft text-accent text-xs px-4 py-3 mb-6">
        Crear, editar y borrar categorías va a fallar hasta que corrijas
        <code className="mx-1">categoriasServices.js</code> en tu backend — los
        nombres de función no coinciden con lo que llama el controller (te
        paso el archivo corregido). El listado sí funciona ya.
      </div>
      <AdminCrudTable
        title="Categorías"
        api={categoriasApi}
        columns={[{ key: 'nombre', label: 'Nombre' }]}
        fields={[{ name: 'nombre', label: 'Nombre', required: true }]}
        emptyItem={{ nombre: '' }}
      />
    </div>
  );
}
