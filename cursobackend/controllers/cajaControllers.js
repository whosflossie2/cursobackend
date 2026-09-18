module.exports = function (app) {

    const verificarToken = require('../middleware/verificarToken')

    // Resumen del sistema para un día puntual + el cierre ya guardado (si
    // existe). GET /caja/resumen?fecha=2026-09-16
    app.get('/caja/resumen', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require('../services/cajaServices')
        const response = await services.getResumenDia(req.query.fecha)
        res.status(response.status).send(response.result)
    })

    // Historial de cierres ya guardados.
    app.get('/caja/cierres', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require('../services/cajaServices')
        const response = await services.getCierres()
        res.status(response.status).send(response.result)
    })

    // Crea o actualiza el cierre de un día.
    // Body: { fecha, efectivo_esperado, efectivo_contado, observaciones }
    app.post('/caja/cierre', verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require('../services/cajaServices')
        const response = await services.guardarCierre(req.body)
        res.status(response.status).send(response.result)
    })

}