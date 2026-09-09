// Configuración del costo de envío por departamento (Uruguay).
// Esta tabla se calcula del lado del SERVIDOR (no confiamos en un costo
// que mande el frontend) para que nadie pueda manipular el precio final
// del pedido.

const DEPARTAMENTOS = [
    'Artigas', 'Canelones', 'Cerro Largo', 'Colonia', 'Durazno', 'Flores',
    'Florida', 'Lavalleja', 'Maldonado', 'Montevideo', 'Paysandú',
    'Río Negro', 'Rivera', 'Rocha', 'Salto', 'San José', 'Soriano',
    'Tacuarembó', 'Treinta y Tres',
]

// Canelones y San José se consideran "área metropolitana" (más baratos
// de entregar que el resto del interior).
const ZONA_METROPOLITANA = ['Canelones', 'San José']

const COSTOS = {
    montevideo: 150,
    metropolitana: 200,
    interior: 350,
}

// Envío gratis a partir de este subtotal (antes de sumar el envío).
const ENVIO_GRATIS_DESDE = 3000

function calcularCostoEnvio(departamento, subtotal) {
    if (subtotal >= ENVIO_GRATIS_DESDE) return 0
    if (departamento === 'Montevideo') return COSTOS.montevideo
    if (ZONA_METROPOLITANA.includes(departamento)) return COSTOS.metropolitana
    return COSTOS.interior
}

module.exports = { DEPARTAMENTOS, calcularCostoEnvio, ENVIO_GRATIS_DESDE }