// Espejo de config/envio.js del backend, SOLO para mostrar una estimación
// en el checkout antes de confirmar. El costo real y definitivo lo calcula
// el backend (así nadie puede manipular el precio final desde acá).

export const DEPARTAMENTOS = [
  'Artigas', 'Canelones', 'Cerro Largo', 'Colonia', 'Durazno', 'Flores',
  'Florida', 'Lavalleja', 'Maldonado', 'Montevideo', 'Paysandú',
  'Río Negro', 'Rivera', 'Rocha', 'Salto', 'San José', 'Soriano',
  'Tacuarembó', 'Treinta y Tres',
];

const ZONA_METROPOLITANA = ['Canelones', 'San José'];
const COSTOS = { montevideo: 150, metropolitana: 200, interior: 350 };
export const ENVIO_GRATIS_DESDE = 3000;

export function calcularCostoEnvioEstimado(departamento, subtotal) {
  if (!departamento) return null;
  if (subtotal >= ENVIO_GRATIS_DESDE) return 0;
  if (departamento === 'Montevideo') return COSTOS.montevideo;
  if (ZONA_METROPOLITANA.includes(departamento)) return COSTOS.metropolitana;
  return COSTOS.interior;
}