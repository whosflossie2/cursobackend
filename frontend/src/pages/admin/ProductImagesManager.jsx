import { useEffect, useRef, useState } from 'react';
import { productosImagenesApi } from '../../api/resources';
import { toImageUrl } from '../../utils/format';

/**
 * Panel de imágenes de un producto: lista, sube y borra fotos.
 * Solo tiene sentido cuando el producto ya existe (necesita su id), por eso
 * ProductosAdmin lo muestra únicamente en modo "Editar", no en "Nuevo".
 */
export default function ProductImagesManager({ productoId }) {
  const [imagenes, setImagenes] = useState(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const cargar = () => {
    productosImagenesApi
      .list(productoId)
      .then((data) => setImagenes(Array.isArray(data) ? data : []))
      .catch(() => setImagenes([]));
  };

  useEffect(cargar, [productoId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setSubiendo(true);
    setError(null);
    try {
      await productosImagenesApi.upload(productoId, files);
      cargar();
    } catch (err) {
      const data = err?.response?.data;
      setError(typeof data === 'string' ? data : 'No pudimos subir la imagen.');
    } finally {
      setSubiendo(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDelete = async (imagen) => {
    if (!confirm('¿Borrar esta imagen?')) return;
    try {
      await productosImagenesApi.remove(imagen.id);
      cargar();
    } catch {
      alert('No pudimos borrar la imagen.');
    }
  };

  return (
    <div className="pt-4 mt-4 border-t hairline">
      <label className="text-xs uppercase tracking-wide text-muted">Fotos del producto</label>

      {imagenes === null && <p className="text-xs text-muted mt-2">Cargando imágenes…</p>}

      {imagenes && imagenes.length > 0 && (
        <div className="grid grid-cols-4 gap-2 mt-2">
          {imagenes.map((img) => (
            <div key={img.id} className="relative group">
              <img
                src={toImageUrl(img.url)}
                alt=""
                className="w-full aspect-square object-cover border hairline"
              />
              <button
                type="button"
                onClick={() => handleDelete(img)}
                className="absolute top-1 right-1 bg-ink/80 text-bg text-xs w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                title="Borrar imagen"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {imagenes && imagenes.length === 0 && (
        <p className="text-xs text-muted mt-2">Todavía no subiste fotos de este producto.</p>
      )}

      <div className="mt-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleUpload}
          disabled={subiendo}
          className="text-xs"
        />
        {subiendo && <p className="text-xs text-muted mt-1">Subiendo…</p>}
        {error && <p className="text-xs text-accent mt-1">{error}</p>}
      </div>
    </div>
  );
}