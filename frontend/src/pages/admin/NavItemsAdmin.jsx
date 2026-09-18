import AdminCrudTable from './AdminCrudTable';
import { navItemsApi } from '../../api/resources';

// AdminCrudTable espera un api con { list, create, update, remove }.
// navItemsApi.list() es el endpoint PÚBLICO (solo items activos, el que
// usa el navbar) — acá en el admin usamos listTodos() para poder ver y
// reactivar también los que están desactivados.
const api = {
  list: navItemsApi.listTodos,
  create: navItemsApi.create,
  update: navItemsApi.update,
  remove: navItemsApi.remove,
};

export default function NavItemsAdmin() {
  return (
    <div>
      <p className="text-sm text-muted mb-6 -mt-2">
        Estos son los links del menú de navegación del sitio (arriba de todo, al lado del logo). El{' '}
        <span className="text-ink">orden</span> define de izquierda a derecha, y un item{' '}
        <span className="text-ink">desactivado</span> deja de mostrarse sin necesidad de borrarlo.
      </p>
      <AdminCrudTable
        title="Menú del sitio"
        api={api}
        columns={[
          { key: 'nombre', label: 'Nombre' },
          { key: 'url', label: 'URL' },
          { key: 'orden', label: 'Orden' },
          {
            key: 'activo',
            label: 'Estado',
            render: (row) => (Number(row.activo) ? 'Activo' : 'Desactivado'),
          },
        ]}
        fields={[
          { name: 'nombre', label: 'Nombre (ej: Colombia)', required: true },
          { name: 'url', label: 'URL (ej: /catalogo?categoria=colombia)', required: true },
          { name: 'orden', label: 'Orden (menor = más a la izquierda)', type: 'number' },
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
        emptyItem={{ nombre: '', url: '', orden: 0, activo: 1 }}
      />
    </div>
  );
}