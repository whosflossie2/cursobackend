const verificarToken = require('../middleware/verificarToken')
const { generarXLSX, generarCSV, generarPDF, formatearValor } = require('../utils/exportar')

// Todo lo de reportes es información sensible del negocio (facturación,
// clientes, costos de proveedores), así que va entero detrás de admin.

// Nombre de archivo seguro: sin espacios ni acentos raros que rompan la
// cabecera Content-Disposition.
function nombreArchivo(base, extension) {
    const limpio = String(base)
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')  // saca acentos
        .replace(/[^a-zA-Z0-9-_]+/g, '-')
        .replace(/-+/g, '-')
        .toLowerCase()
    return `${limpio}.${extension}`
}

async function responderExportacion(res, formato, archivo, datos) {
    if (formato === 'pdf') {
        // El PDF tiene menos ancho disponible que una hoja de cálculo, así
        // que si vino un juego de columnas más compacto (columnasPDF) lo
        // usamos para el PDF en particular; Excel y CSV siguen con las
        // columnas completas.
        const { columnasPDF, ...resto } = datos
        const buffer = await generarPDF({ ...resto, columnas: columnasPDF || datos.columnas })
        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo(archivo, 'pdf')}"`)
        return res.send(buffer)
    }
    if (formato === 'csv') {
        const buffer = generarCSV(datos)
        res.setHeader('Content-Type', 'text/csv; charset=utf-8')
        res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo(archivo, 'csv')}"`)
        return res.send(buffer)
    }
    // Por defecto: Excel de verdad (.xlsx). A diferencia del CSV, no depende
    // del idioma en el que esté configurado el Excel de quien lo abre.
    const buffer = await generarXLSX(datos)
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo(archivo, 'xlsx')}"`)
    return res.send(buffer)
}

const dinero = (valor) => `$ ${formatearValor(valor, 'dinero')}`

module.exports = function (app) {

    // ------------------------------------------------------------------
    // GET /reportes/ventas?desde=2026-09-01&hasta=2026-09-30&estado=pagado
    // Devuelve JSON para mostrar en pantalla (resumen + pedidos + ranking).
    // ------------------------------------------------------------------
    app.get('/reportes/ventas', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require('../services/reportesServices')
        const response = await services.getReporteVentas(req.query)
        res.status(response.status).send(response.result)
    })

    // ------------------------------------------------------------------
    // GET /reportes/ventas/export?desde=&hasta=&estado=&formato=xlsx|pdf|csv
    // Mismo reporte pero como archivo descargable.
    // ------------------------------------------------------------------
    app.get('/reportes/ventas/export', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require('../services/reportesServices')
        const response = await services.getReporteVentas(req.query)
        if (response.status !== 200) {
            return res.status(response.status).send(response.result)
        }

        const { resumen, ventas } = response.result
        const formato = ['pdf', 'csv', 'xlsx'].includes(req.query.formato) ? req.query.formato : 'xlsx'

        // Columnas completas: se usan para Excel y CSV, que tienen todo el
        // ancho que necesiten.
        const columnas = [
            { key: 'id', label: 'Pedido', tipo: 'numero', ancho: 0.7 },
            { key: 'fecha', label: 'Fecha', tipo: 'fecha', ancho: 1 },
            { key: 'cliente', label: 'Cliente', ancho: 2 },
            { key: 'email', label: 'Email', ancho: 2.2 },
            { key: 'estado', label: 'Estado', ancho: 1 },
            { key: 'metodo_pago', label: 'Pago', ancho: 1.2 },
            { key: 'tipo_envio', label: 'Envío', ancho: 0.9 },
            { key: 'departamento', label: 'Departamento', ancho: 1.3 },
            { key: 'articulos', label: 'Artículos', tipo: 'numero', ancho: 0.8 },
            { key: 'subtotal', label: 'Subtotal', tipo: 'dinero', ancho: 1.1 },
            { key: 'costo_envio', label: 'Costo envío', tipo: 'dinero', ancho: 1.1 },
            { key: 'total', label: 'Total', tipo: 'dinero', ancho: 1.1 },
        ]

        // Columnas para el PDF: sin email (es la más ancha y ya está en el
        // Excel/CSV) y con etiquetas cortas, para que ninguna se corte.
        const columnasPDF = [
            { key: 'id', label: 'Pedido', tipo: 'numero', ancho: 0.7 },
            { key: 'fecha', label: 'Fecha', tipo: 'fecha', ancho: 1 },
            { key: 'cliente', label: 'Cliente', ancho: 1.8 },
            { key: 'estado', label: 'Estado', ancho: 1 },
            { key: 'metodo_pago', label: 'Pago', ancho: 1.1 },
            { key: 'tipo_envio', label: 'Envío', ancho: 0.9 },
            { key: 'departamento', label: 'Depto.', ancho: 1 },
            { key: 'articulos', label: 'Cant.', tipo: 'numero', ancho: 0.7 },
            { key: 'subtotal', label: 'Subtotal', tipo: 'dinero', ancho: 1 },
            { key: 'costo_envio', label: 'Envío $', tipo: 'dinero', ancho: 1 },
            { key: 'total', label: 'Total', tipo: 'dinero', ancho: 1 },
        ]

        const totales = [
            { label: 'Pedidos en el período', valor: resumen.cantidad_pedidos },
            { label: 'Pedidos válidos (sin cancelados)', valor: resumen.cantidad_pedidos_validos },
            { label: 'Artículos vendidos', valor: resumen.articulos },
            { label: 'Subtotal productos', valor: dinero(resumen.subtotal) },
            { label: 'Envíos cobrados', valor: dinero(resumen.envios) },
            { label: 'TOTAL facturado', valor: dinero(resumen.total) },
            { label: 'Ticket promedio', valor: dinero(resumen.ticket_promedio) },
        ]

        try {
            await responderExportacion(res, formato, `ventas-${resumen.desde}-a-${resumen.hasta}`, {
                titulo: 'Reporte de ventas',
                hoja: 'Ventas',
                subtitulo: `Período: ${resumen.desde} a ${resumen.hasta} — Estado: ${resumen.estado}`,
                columnas,
                columnasPDF,
                filas: ventas,
                totales,
            })
        } catch (error) {
            console.log('No se pudo generar el archivo:', error.message)
            res.status(500).send('No se pudo generar el archivo')
        }
    })

    // ------------------------------------------------------------------
    // GET /reportes/proveedores
    // Lista de distribuidores cargados en entrada de mercadería.
    // ------------------------------------------------------------------
    app.get('/reportes/proveedores', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require('../services/reportesServices')
        const response = await services.getProveedores()
        res.status(response.status).send(response.result)
    })

    // ------------------------------------------------------------------
    // GET /reportes/proveedor?proveedor=Nombre&desde=&hasta=
    // Qué se vendió, en ese período, de los productos que trajo ese
    // distribuidor.
    // ------------------------------------------------------------------
    app.get('/reportes/proveedor', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require('../services/reportesServices')
        const response = await services.getReporteProveedor(req.query.proveedor, req.query)
        res.status(response.status).send(response.result)
    })

    // ------------------------------------------------------------------
    // GET /reportes/proveedor/export?proveedor=&desde=&hasta=&formato=xlsx|pdf|csv
    // ------------------------------------------------------------------
    app.get('/reportes/proveedor/export', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require('../services/reportesServices')
        const response = await services.getReporteProveedor(req.query.proveedor, req.query)
        if (response.status !== 200) {
            return res.status(response.status).send(response.result)
        }

        const { resumen, productos } = response.result
        const formato = ['pdf', 'csv', 'xlsx'].includes(req.query.formato) ? req.query.formato : 'xlsx'

        const columnas = [
            { key: 'id', label: 'ID', tipo: 'numero', ancho: 0.6 },
            { key: 'nombre', label: 'Producto', ancho: 3 },
            { key: 'ingresado', label: 'Ingresado', tipo: 'numero', ancho: 1 },
            { key: 'vendido', label: 'Vendido', tipo: 'numero', ancho: 1 },
            { key: 'stock', label: 'Stock actual', tipo: 'numero', ancho: 1 },
            { key: 'costo_promedio', label: 'Costo prom.', tipo: 'dinero', ancho: 1.2 },
            { key: 'precio_actual', label: 'Precio venta', tipo: 'dinero', ancho: 1.2 },
            { key: 'importe', label: 'Importe vendido', tipo: 'dinero', ancho: 1.4 },
        ]

        // Para el PDF, etiquetas un poco más cortas en las columnas de
        // dinero para que no compitan tanto por espacio.
        const columnasPDF = [
            { key: 'id', label: 'ID', tipo: 'numero', ancho: 0.6 },
            { key: 'nombre', label: 'Producto', ancho: 3 },
            { key: 'ingresado', label: 'Ingresado', tipo: 'numero', ancho: 1 },
            { key: 'vendido', label: 'Vendido', tipo: 'numero', ancho: 1 },
            { key: 'stock', label: 'Stock', tipo: 'numero', ancho: 0.8 },
            { key: 'costo_promedio', label: 'Costo prom.', tipo: 'dinero', ancho: 1.1 },
            { key: 'precio_actual', label: 'Precio', tipo: 'dinero', ancho: 1 },
            { key: 'importe', label: 'Importe vendido', tipo: 'dinero', ancho: 1.3 },
        ]

        const totales = [
            { label: 'Distribuidor', valor: resumen.proveedor },
            { label: 'Productos de este distribuidor', valor: resumen.productos },
            { label: 'Unidades ingresadas (histórico)', valor: resumen.unidades_ingresadas },
            { label: 'Unidades vendidas en el período', valor: resumen.unidades_vendidas },
            { label: 'Importe vendido', valor: dinero(resumen.importe_vendido) },
        ]

        try {
            await responderExportacion(res, formato, `ventas-${resumen.proveedor}-${resumen.desde}-a-${resumen.hasta}`, {
                titulo: `Ventas por distribuidor — ${resumen.proveedor}`,
                hoja: 'Por distribuidor',
                subtitulo: `Período: ${resumen.desde} a ${resumen.hasta}`,
                columnas,
                columnasPDF,
                filas: productos,
                totales,
            })
        } catch (error) {
            console.log('No se pudo generar el archivo:', error.message)
            res.status(500).send('No se pudo generar el archivo')
        }
    })
}