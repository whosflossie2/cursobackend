const conn = require('../config/conn.js')

// ============================================================
// IMPORTANTE — leer antes de tocar este archivo
// ============================================================
// Esto NO es facturación electrónica fiscal (CFE) habilitada por la DGI.
// Es un "comprobante interno": un recibo con numeración correlativa que
// se le puede dar/mandar al cliente como respaldo de su compra, y que
// sirve de base para más adelante conectar un proveedor de servicios
// electrónicos (PSE) autorizado por la DGI si el negocio lo necesita.
//
// Para facturar de verdad en Uruguay hace falta:
//   1) Inscribirse como emisor electrónico ante la DGI.
//   2) Contratar un PSE autorizado (ej. Uruware, IPCO, dGuard, Bantotal,
//      etc.) o usar el emisor de la propia DGI para monotributistas.
//   3) Firmar cada comprobante digitalmente y mandarlo a la DGI antes de
//      entregárselo al cliente.
// Ese trámite y esa integración están fuera del alcance de este proyecto
// (no es algo que se resuelva escribiendo código: requiere gestión con
// un proveedor certificado), pero la numeración correlativa que armamos
// acá es exactamente el mismo concepto que usaría un sistema real, así
// que el día de mañana se puede enchufar ahí sin rehacer todo.
// ============================================================

const SERIE = 'A'

const comprobantes = {

    // Si la venta ya tiene comprobante, devuelve el mismo (nunca genera
    // dos para la misma venta). Si no tiene, saca el próximo número de la
    // serie de forma segura: SELECT ... FOR UPDATE bloquea esa fila hasta
    // el commit, así que si dos personas generan un comprobante al mismo
    // tiempo, no pueden terminar con el mismo número.
    async generarParaVenta(ventaId) {
        try {
            const existente = await conn.query('SELECT * FROM comprobantes WHERE venta_id = ?', [ventaId])
            if (existente.length > 0) {
                return { result: existente[0], status: 200 }
            }

            const ventas = await conn.query('SELECT id FROM ventas WHERE id = ?', [ventaId])
            if (ventas.length === 0) {
                return { result: 'No se encontró esa venta', status: 404 }
            }

            const comprobante = await conn.transaction(async (query) => {
                const filas = await query(
                    'SELECT ultimo_numero FROM numeracion_comprobantes WHERE serie = ? FOR UPDATE',
                    [SERIE]
                )
                const numero = (filas[0]?.ultimo_numero || 0) + 1

                await query('UPDATE numeracion_comprobantes SET ultimo_numero = ? WHERE serie = ?', [numero, SERIE])
                const resultado = await query(
                    'INSERT INTO comprobantes (venta_id, serie, numero) VALUES (?, ?, ?)',
                    [ventaId, SERIE, numero]
                )

                return { id: resultado.insertId, venta_id: ventaId, serie: SERIE, numero, fecha_emision: new Date() }
            })

            return { result: comprobante, status: 201 }
        } catch (error) {
            console.log('Error al generar el comprobante:', error.message)
            return { result: 'Error en la consulta SQL', status: 400 }
        }
    },

    async getPorVenta(ventaId) {
        try {
            const filas = await conn.query('SELECT * FROM comprobantes WHERE venta_id = ?', [ventaId])
            if (filas.length === 0) {
                return { result: 'Esta venta todavía no tiene comprobante generado', status: 404 }
            }
            return { result: filas[0], status: 200 }
        } catch (error) {
            return { result: 'Error en la consulta SQL', status: 400 }
        }
    },

}

module.exports = comprobantes