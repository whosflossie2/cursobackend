const conn = require('../config/conn.js')

// Acepta solo YYYY-MM-DD, igual que en reportesServices.
function validarFecha(valor) {
    if (typeof valor !== 'string') return null
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null
    const fecha = new Date(valor)
    return isNaN(fecha) ? null : valor
}

function hoyISO() {
    const hoy = new Date()
    const aaaa = hoy.getFullYear()
    const mm = String(hoy.getMonth() + 1).padStart(2, '0')
    const dd = String(hoy.getDate()).padStart(2, '0')
    return `${aaaa}-${mm}-${dd}`
}

// Suma de ventas de un día puntual, agrupadas por método de pago. Esto es
// SOLO lo que registró el sistema (pedidos online); si el local también
// vende presencialmente en el mostrador, esas ventas no pasan por acá y
// hay que sumarlas a mano en el campo "efectivo esperado" del cierre.
async function resumenDelDia(fecha) {
    const sql = `
        SELECT metodo_pago, COUNT(*) AS pedidos, COALESCE(SUM(total), 0) AS total
        FROM ventas
        WHERE fecha = ? AND estado <> 'cancelado'
        GROUP BY metodo_pago
    `
    const filas = await conn.query(sql, [fecha])
    const porMetodo = { mercado_pago: 0, red_cobranza: 0 }
    let pedidos = 0
    for (const fila of filas) {
        if (porMetodo[fila.metodo_pago] !== undefined) porMetodo[fila.metodo_pago] = Number(fila.total)
        pedidos += Number(fila.pedidos)
    }
    return {
        pedidos,
        total_mercado_pago: porMetodo.mercado_pago,
        total_red_cobranza: porMetodo.red_cobranza,
        total_sistema: porMetodo.mercado_pago + porMetodo.red_cobranza,
    }
}

const caja = {

    // Resumen de un día + el cierre ya guardado para esa fecha, si existe
    // (para que la pantalla se abra mostrando lo último que se cargó).
    async getResumenDia(fechaQuery) {
        const fecha = validarFecha(fechaQuery) || hoyISO()
        try {
            const resumen = await resumenDelDia(fecha)
            const cierres = await conn.query('SELECT * FROM cierres_caja WHERE fecha = ?', [fecha])
            return { result: { fecha, ...resumen, cierre: cierres[0] || null }, status: 200 }
        } catch (error) {
            console.log('Error en el resumen de caja:', error.message)
            return { result: 'Error en la consulta SQL', status: 400 }
        }
    },

    // Historial de cierres ya guardados, más recientes primero.
    async getCierres() {
        try {
            const filas = await conn.query('SELECT * FROM cierres_caja ORDER BY fecha DESC LIMIT 60')
            return { result: filas, status: 200 }
        } catch (error) {
            console.log('Error al listar cierres de caja:', error.message)
            return { result: 'Error en la consulta SQL', status: 400 }
        }
    },

    // Crea o actualiza (upsert por fecha) el cierre de un día. El total del
    // sistema se recalcula acá mismo en el momento de guardar — nunca
    // confiamos en un total que venga armado desde el frontend — y queda
    // grabado como una FOTO: si más adelante se edita o cancela una venta
    // de ese día, el cierre ya guardado no cambia solo.
    async guardarCierre(body) {
        const fecha = validarFecha(body.fecha)
        if (!fecha) {
            return { result: 'La fecha debe tener el formato AAAA-MM-DD', status: 400 }
        }

        const aNumeroONulo = (valor) => (valor === '' || valor === undefined || valor === null ? null : Number(valor))
        const efectivoEsperado = aNumeroONulo(body.efectivo_esperado)
        const efectivoContado = aNumeroONulo(body.efectivo_contado)
        const diferencia =
            efectivoEsperado !== null && efectivoContado !== null
                ? Number((efectivoContado - efectivoEsperado).toFixed(2))
                : null

        try {
            const resumen = await resumenDelDia(fecha)

            await conn.query(
                `INSERT INTO cierres_caja
                    (fecha, total_sistema, total_mercado_pago, total_red_cobranza, pedidos,
                     efectivo_esperado, efectivo_contado, diferencia, observaciones)
                 VALUES (?,?,?,?,?,?,?,?,?)
                 ON DUPLICATE KEY UPDATE
                    total_sistema = VALUES(total_sistema),
                    total_mercado_pago = VALUES(total_mercado_pago),
                    total_red_cobranza = VALUES(total_red_cobranza),
                    pedidos = VALUES(pedidos),
                    efectivo_esperado = VALUES(efectivo_esperado),
                    efectivo_contado = VALUES(efectivo_contado),
                    diferencia = VALUES(diferencia),
                    observaciones = VALUES(observaciones)`,
                [
                    fecha, resumen.total_sistema, resumen.total_mercado_pago, resumen.total_red_cobranza,
                    resumen.pedidos, efectivoEsperado, efectivoContado, diferencia, body.observaciones || null,
                ]
            )

            return { result: 'Cierre de caja guardado correctamente', status: 200 }
        } catch (error) {
            console.log('Error al guardar el cierre de caja:', error.message)
            return { result: 'Error en la consulta SQL', status: 400 }
        }
    },
}

module.exports = caja