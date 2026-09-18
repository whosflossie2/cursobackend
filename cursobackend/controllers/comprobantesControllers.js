const { generarComprobantePDF } = require('../utils/exportar')

module.exports = function (app) {

    const verificarToken = require('../middleware/verificarToken')

    // Genera (o devuelve el existente) el comprobante de una venta.
    app.post('/ventas/:id/comprobante', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require('../services/comprobantesServices')
        const response = await services.generarParaVenta(req.params.id)
        res.status(response.status).send(response.result)
    })

    app.get('/ventas/:id/comprobante', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require('../services/comprobantesServices')
        const response = await services.getPorVenta(req.params.id)
        res.status(response.status).send(response.result)
    })

    // Genera el comprobante si todavía no existe (idempotente) y devuelve
    // el PDF del recibo, listo para descargar/imprimir/mandar por mail.
    app.get('/ventas/:id/comprobante/pdf', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const comprobantesServices = require('../services/comprobantesServices')
        const ventasServices = require('../services/ventasServices')

        const respuestaComprobante = await comprobantesServices.generarParaVenta(req.params.id)
        if (respuestaComprobante.status !== 200 && respuestaComprobante.status !== 201) {
            return res.status(respuestaComprobante.status).send(respuestaComprobante.result)
        }

        const respuestaVenta = await ventasServices.getVentasById(req.params.id)
        if (respuestaVenta.status !== 200) {
            return res.status(respuestaVenta.status).send(respuestaVenta.result)
        }
        const venta = Array.isArray(respuestaVenta.result) ? respuestaVenta.result[0] : respuestaVenta.result

        try {
            const buffer = await generarComprobantePDF({
                comprobante: respuestaComprobante.result,
                venta,
                negocio: { nombre: 'TERRA' },
            })
            const numero = `${respuestaComprobante.result.serie}-${String(respuestaComprobante.result.numero).padStart(6, '0')}`
            res.setHeader('Content-Type', 'application/pdf')
            res.setHeader('Content-Disposition', `attachment; filename="comprobante-${numero}.pdf"`)
            res.send(buffer)
        } catch (error) {
            console.log('No se pudo generar el PDF del comprobante:', error.message)
            res.status(500).send('No se pudo generar el comprobante')
        }
    })

}