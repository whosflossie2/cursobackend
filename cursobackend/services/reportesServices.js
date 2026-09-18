const conn = require('../config/conn.js')

// Las ventas canceladas no cuentan como facturación: las dejamos fuera de
// todos los totales (se pueden ver igual filtrando por estado).
const ESTADOS_VALIDOS = ['pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado']

// Acepta solo fechas con formato YYYY-MM-DD. Si viene cualquier otra cosa
// (o nada), devolvemos null y el service usa el valor por defecto. Así no
// metemos texto arbitrario en la consulta.
function validarFecha(valor) {
    if (typeof valor !== 'string') return null
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null
    const fecha = new Date(valor)
    return isNaN(fecha) ? null : valor
}

// Primer día del mes actual / hoy, como valores por defecto del reporte.
function rangoPorDefecto() {
    const hoy = new Date()
    const aaaa = hoy.getFullYear()
    const mm = String(hoy.getMonth() + 1).padStart(2, '0')
    const dd = String(hoy.getDate()).padStart(2, '0')
    return { desde: `${aaaa}-${mm}-01`, hasta: `${aaaa}-${mm}-${dd}` }
}

function normalizarFiltros(filtros = {}) {
    const porDefecto = rangoPorDefecto()
    const desde = validarFecha(filtros.desde) || porDefecto.desde
    const hasta = validarFecha(filtros.hasta) || porDefecto.hasta
    const estado = ESTADOS_VALIDOS.includes(filtros.estado) ? filtros.estado : null
    return { desde, hasta, estado }
}

const reportes = {

    normalizarFiltros,

    // ------------------------------------------------------------------
    // REPORTE DE VENTAS DEL PERÍODO
    // Devuelve: una fila por pedido + un resumen + el ranking de productos.
    // ------------------------------------------------------------------
    async getReporteVentas(filtros) {
        const { desde, hasta, estado } = normalizarFiltros(filtros)

        // Una fila por venta, con la cantidad de artículos calculada en la
        // misma consulta (así el frontend no tiene que pedir los detalles
        // pedido por pedido).
        let sqlVentas = `
            SELECT
                v.id,
                v.fecha,
                v.estado,
                v.metodo_pago,
                v.tipo_envio,
                v.departamento,
                v.costo_envio,
                v.total,
                COALESCE(NULLIF(TRIM(CONCAT(COALESCE(v.nombre_cliente,''),' ',COALESCE(v.apellido_cliente,''))), ''), c.nombre, 'Sin datos') AS cliente,
                COALESCE(v.email_cliente, c.email, '') AS email,
                COALESCE(d.articulos, 0) AS articulos,
                COALESCE(d.subtotal, 0) AS subtotal
            FROM ventas v
            LEFT JOIN clientes c ON c.id = v.cliente_id
            LEFT JOIN (
                SELECT venta_id,
                       SUM(cantidad) AS articulos,
                       SUM(cantidad * precio) AS subtotal
                FROM detalles_ventas
                GROUP BY venta_id
            ) d ON d.venta_id = v.id
            WHERE v.fecha BETWEEN ? AND ?
        `
        const parametros = [desde, hasta]
        if (estado) {
            sqlVentas += ' AND v.estado = ? '
            parametros.push(estado)
        }
        sqlVentas += ' ORDER BY v.fecha ASC, v.id ASC'

        // Ranking de productos vendidos en el mismo período (sin canceladas).
        let sqlProductos = `
            SELECT
                p.id,
                p.nombre,
                SUM(dv.cantidad) AS cantidad,
                SUM(dv.cantidad * dv.precio) AS importe
            FROM detalles_ventas dv
            JOIN ventas v ON v.id = dv.venta_id
            JOIN productos p ON p.id = dv.producto_id
            WHERE v.fecha BETWEEN ? AND ?
              AND v.estado <> 'cancelado'
        `
        const parametrosProductos = [desde, hasta]
        if (estado) {
            sqlProductos += ' AND v.estado = ? '
            parametrosProductos.push(estado)
        }
        sqlProductos += ' GROUP BY p.id, p.nombre ORDER BY cantidad DESC'

        try {
            const ventas = await conn.query(sqlVentas, parametros)
            const productos = await conn.query(sqlProductos, parametrosProductos)

            // El resumen lo calculamos en JS sobre las filas que ya trajimos
            // (son pocas: las de un mes) en vez de hacer otra consulta.
            const noCanceladas = ventas.filter((v) => v.estado !== 'cancelado')
            const resumen = {
                desde,
                hasta,
                estado: estado || 'todos',
                cantidad_pedidos: ventas.length,
                cantidad_pedidos_validos: noCanceladas.length,
                subtotal: noCanceladas.reduce((a, v) => a + Number(v.subtotal || 0), 0),
                envios: noCanceladas.reduce((a, v) => a + Number(v.costo_envio || 0), 0),
                total: noCanceladas.reduce((a, v) => a + Number(v.total || 0), 0),
                articulos: noCanceladas.reduce((a, v) => a + Number(v.articulos || 0), 0),
            }
            resumen.ticket_promedio = resumen.cantidad_pedidos_validos
                ? resumen.total / resumen.cantidad_pedidos_validos
                : 0

            return { result: { resumen, ventas, productos }, status: 200 }
        } catch (error) {
            console.log('Error en el reporte de ventas:', error.message)
            return { result: 'Error en la consulta SQL', status: 400 }
        }
    },

    // ------------------------------------------------------------------
    // LISTA DE DISTRIBUIDORES
    // Salen de las entradas de mercadería ya cargadas (no hay tabla aparte).
    // ------------------------------------------------------------------
    async getProveedores() {
        const sql = `
            SELECT
                proveedor,
                COUNT(*) AS entradas,
                SUM(cantidad) AS unidades_ingresadas,
                MAX(fecha) AS ultima_entrada
            FROM entrada_mercaderia
            WHERE proveedor IS NOT NULL AND TRIM(proveedor) <> ''
            GROUP BY proveedor
            ORDER BY proveedor ASC
        `
        try {
            const resultado = await conn.query(sql)
            return { result: resultado, status: 200 }
        } catch (error) {
            console.log('Error al listar proveedores:', error.message)
            return { result: 'Error en la consulta SQL', status: 400 }
        }
    },

    // ------------------------------------------------------------------
    // REPORTE POR DISTRIBUIDOR
    // "De lo que me trajo este distribuidor, ¿qué se vendió?"
    // Un producto pertenece a un distribuidor si alguna vez entró por una
    // entrada de mercadería suya.
    // ------------------------------------------------------------------
    async getReporteProveedor(proveedor, filtros) {
        if (!proveedor || !String(proveedor).trim()) {
            return { result: 'Falta indicar el distribuidor', status: 400 }
        }
        const { desde, hasta } = normalizarFiltros(filtros)
        const nombreProveedor = String(proveedor).trim()

        const sql = `
            SELECT
                p.id,
                p.nombre,
                p.precio AS precio_actual,
                p.stock,
                COALESCE(e.unidades_ingresadas, 0) AS ingresado,
                COALESCE(e.costo_promedio, 0) AS costo_promedio,
                COALESCE(vt.unidades, 0) AS vendido,
                COALESCE(vt.importe, 0) AS importe
            FROM productos p
            JOIN (
                SELECT producto_id,
                       SUM(cantidad) AS unidades_ingresadas,
                       AVG(costo) AS costo_promedio
                FROM entrada_mercaderia
                WHERE proveedor = ?
                GROUP BY producto_id
            ) e ON e.producto_id = p.id
            LEFT JOIN (
                SELECT dv.producto_id,
                       SUM(dv.cantidad) AS unidades,
                       SUM(dv.cantidad * dv.precio) AS importe
                FROM detalles_ventas dv
                JOIN ventas v ON v.id = dv.venta_id
                WHERE v.fecha BETWEEN ? AND ?
                  AND v.estado <> 'cancelado'
                GROUP BY dv.producto_id
            ) vt ON vt.producto_id = p.id
            ORDER BY vendido DESC, p.nombre ASC
        `

        try {
            const productos = await conn.query(sql, [nombreProveedor, desde, hasta])
            const resumen = {
                proveedor: nombreProveedor,
                desde,
                hasta,
                productos: productos.length,
                unidades_vendidas: productos.reduce((a, p) => a + Number(p.vendido || 0), 0),
                importe_vendido: productos.reduce((a, p) => a + Number(p.importe || 0), 0),
                unidades_ingresadas: productos.reduce((a, p) => a + Number(p.ingresado || 0), 0),
            }
            return { result: { resumen, productos }, status: 200 }
        } catch (error) {
            console.log('Error en el reporte por proveedor:', error.message)
            return { result: 'Error en la consulta SQL', status: 400 }
        }
    },
}

module.exports = reportes