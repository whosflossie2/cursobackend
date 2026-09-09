import { useEffect, useState } from 'react';
import { Loader, EmptyState, ErrorState } from '../../components/State';

/**
 * Tabla CRUD genérica reutilizada por Productos, Categorías, Clientes, etc.
 *
 * props:
 *  - title: string
 *  - api: { list, create, update, remove }
 *  - columns: [{ key, label, render?(row) }]
 *  - fields: [{ name, label, type, required?, options? }]  -> define el formulario
 *  - emptyItem: objeto con los valores por defecto del formulario
 */
export default function AdminCrudTable({ title, api, columns, fields, emptyItem, renderExtra }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // null = cerrado, {} = nuevo, {...} = editar
  const [form, setForm] = useState(emptyItem);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const load = () => {
    setError(null);
    api
      .list()
      .then((data) => setItems(Array.isArray(data) ? data : Object.values(data ?? {}).find(Array.isArray) ?? []))
      .catch(() => setError(true));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openNew = () => {
    setForm(emptyItem);
    setFormError(null);
    setEditing({});
  };

  const openEdit = (row) => {
    setForm({ ...emptyItem, ...row });
    setFormError(null);
    setEditing(row);
  };

  const closeModal = () => setEditing(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      if (editing?.id) {
        await api.update(editing.id, form);
      } else {
        await api.create(form);
      }
      closeModal();
      load();
    } catch (err) {
      const data = err?.response?.data;
      const backendMessage = typeof data === 'string' ? data : data?.message || data?.result;
      setFormError(
        backendMessage || 'No pudimos guardar. Revisá los campos y el endpoint del backend.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row) => {
    if (!confirm('¿Eliminar este registro?')) return;
    try {
      await api.remove(row.id);
      load();
    } catch {
      alert('No pudimos eliminar el registro.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl">{title}</h1>
        <button
          onClick={openNew}
          className="bg-primary text-bg text-xs uppercase tracking-wide px-4 py-2 hover:opacity-90"
        >
          + Nuevo
        </button>
      </div>

      {error && <ErrorState message="No pudimos cargar los datos. Revisá el endpoint y que el backend esté corriendo." />}
      {!error && items === null && <Loader />}
      {items && items.length === 0 && <EmptyState title="Todavía no hay registros" />}

      {items && items.length > 0 && (
        <div className="overflow-x-auto border hairline">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                {columns.map((c) => (
                  <th key={c.key} className="px-4 py-3">
                    {c.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {items.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-3">
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right space-x-3">
                    <button onClick={() => openEdit(row)} className="link-underline text-xs uppercase">
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(row)}
                      className="link-underline text-xs uppercase text-accent"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing !== null && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-5 z-50">
          <div className="bg-surface max-w-md w-full max-h-[90vh] overflow-y-auto p-6 border hairline">
            <h2 className="font-display text-xl mb-5 sticky -top-6 bg-surface pt-1 pb-2">
              {editing?.id ? 'Editar registro' : 'Nuevo registro'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              {fields.map((f) => (
                <div key={f.name}>
                  <label className="text-xs uppercase tracking-wide text-muted">{f.label}</label>
                  {f.type === 'select' ? (
                    <select
                      required={f.required}
                      value={form[f.name] ?? ''}
                      onChange={(e) => setForm((s) => ({ ...s, [f.name]: e.target.value }))}
                      className="w-full bg-bg border hairline px-3 py-2 mt-1 text-sm"
                    >
                      <option value="" disabled>
                        Elegí una opción
                      </option>
                      {f.options?.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : f.type === 'textarea' ? (
                    <textarea
                      required={f.required}
                      value={form[f.name] ?? ''}
                      onChange={(e) => setForm((s) => ({ ...s, [f.name]: e.target.value }))}
                      className="w-full bg-bg border hairline px-3 py-2 mt-1 text-sm"
                      rows={3}
                    />
                  ) : (
                    <input
                      type={f.type ?? 'text'}
                      required={f.required}
                      step={f.type === 'number' ? 'any' : undefined}
                      value={form[f.name] ?? ''}
                      onChange={(e) => setForm((s) => ({ ...s, [f.name]: e.target.value }))}
                      className="w-full bg-bg border hairline px-3 py-2 mt-1 text-sm"
                    />
                  )}
                </div>
              ))}

              {formError && <p className="text-xs text-accent">{formError}</p>}

              {renderExtra && editing?.id && renderExtra(editing)}
              {renderExtra && !editing?.id && (
                <p className="text-xs text-muted pt-2">Guardá el registro primero para poder subir fotos.</p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 border hairline text-xs uppercase tracking-wide py-3"
                >
                  Cancelar
                </button>
                <button
                  disabled={saving}
                  className="flex-1 bg-primary text-bg text-xs uppercase tracking-wide py-3 disabled:opacity-50"
                >
                  {saving ? 'Guardando…' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}