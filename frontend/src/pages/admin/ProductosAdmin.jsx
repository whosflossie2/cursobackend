import { useEffect, useState } from 'react';
import AdminCrudTable from './AdminCrudTable';
import ProductImagesManager from './ProductImagesManager';
import { productosApi, categoriasApi, paisesApi } from '../../api/resources';
import { formatPrice } from '../../utils/format';

// Puntajes 1 a 5 (intensidad, dulzor, acidez, cuerpo) — mismo criterio que
// se usa en la ficha del producto en la tienda.
const OPCIONES_1_A_5 = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }));

export default function ProductosAdmin() {
  const [categorias, setCategorias] = useState([]);
  const [paises, setPaises] = useState([]);

  useEffect(() => {
    categoriasApi
      .list()
      .then((data) => setCategorias(Array.isArray(data) ? data : data?.categorias ?? []))
      .catch(() => setCategorias([]));
    paisesApi
      .list()
      .then((data) => setPaises(Array.isArray(data) ? data : data?.paises ?? []))
      .catch(() => setPaises([]));
  }, []);

  const nombreCategoria = (id) => categorias.find((c) => c.id === id)?.nombre ?? '—';
  const nombrePais = (id) => paises.find((p) => p.id === id)?.nombre ?? '—';

  return (
    <AdminCrudTable
      title="Productos"
      api={productosApi}
      columns={[
        { key: 'nombre', label: 'Nombre' },
        { key: 'categoria_id', label: 'Categoría', render: (r) => nombreCategoria(r.categoria_id) },
        { key: 'precio', label: 'Precio', render: (r) => formatPrice(r.precio) },
        {
          key: 'stock',
          label: 'Stock',
          render: (r) =>
            Number(r.stock) <= Number(r.stock_minimo ?? 5) ? (
              <span className="text-accent font-medium" title={`Mínimo configurado: ${r.stock_minimo ?? 5}`}>
                {r.stock} ⚠️
              </span>
            ) : (
              r.stock
            ),
        },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true },
        {
          name: 'categoria_id',
          label: 'Categoría',
          type: 'select',
          required: true,
          options: categorias.map((c) => ({ value: c.id, label: c.nombre })),
        },
        {
          name: 'pais_id',
          label: 'País de origen',
          type: 'select',
          options: paises.map((p) => ({ value: p.id, label: p.nombre })),
        },
        { name: 'precio', label: 'Precio', type: 'number', required: true },
        { name: 'stock', label: 'Stock', type: 'number', required: true },
        {
          name: 'stock_minimo',
          label: 'Avisar cuando quede menos de',
          type: 'number',
        },

        { name: 'origen', label: 'Origen (finca/región)' },
        { name: 'tipo', label: 'Tipo' },
        { name: 'proceso', label: 'Proceso' },
        { name: 'variedad', label: 'Variedad' },
        { name: 'altura', label: 'Altura' },
        { name: 'tueste', label: 'Tueste' },
        { name: 'perfil_sabor', label: 'Perfil de sabor' },
        { name: 'intensidad', label: 'Intensidad', type: 'select', options: OPCIONES_1_A_5 },
        { name: 'dulzor', label: 'Dulzor', type: 'select', options: OPCIONES_1_A_5 },
        { name: 'acidez', label: 'Acidez', type: 'select', options: OPCIONES_1_A_5 },
        { name: 'cuerpo', label: 'Cuerpo', type: 'select', options: OPCIONES_1_A_5 },
        { name: 'peso', label: 'Peso' },
        { name: 'formato', label: 'Formato' },
        { name: 'preparacion_recomendada', label: 'Preparación recomendada' },
        { name: 'ratio_recomendado', label: 'Ratio recomendado' },
        { name: 'temperatura_recomendada', label: 'Temperatura recomendada' },
        { name: 'historia', label: 'Historia', type: 'textarea' },
      ]}
      emptyItem={{
        nombre: '',
        categoria_id: '',
        pais_id: '',
        precio: '',
        stock: '',
        stock_minimo: 5,
        origen: '',
        tipo: '',
        proceso: '',
        variedad: '',
        altura: '',
        tueste: '',
        perfil_sabor: '',
        intensidad: '',
        dulzor: '',
        acidez: '',
        cuerpo: '',
        peso: '',
        formato: '',
        preparacion_recomendada: '',
        ratio_recomendado: '',
        temperatura_recomendada: '',
        historia: '',
      }}
      renderExtra={(item) => <ProductImagesManager productoId={item.id} />}
    />
  );
}