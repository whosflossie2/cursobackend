const verificarGet = require("./../middleware/verificarGet")
const verificarToken = require("./../middleware/verificarToken")

module.exports = function (app) {

    // Listado y detalle de cupones: solo admin (desde ahí se crean,
    // editan y desactivan).
    app.get("/cupones", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/cuponesServices")
        const response = await services.getCupones()
        res.status(response.status).send(response.result)
    })

    app.get("/cupones/:id", verificarToken.verificar, verificarToken.admin, verificarGet.verificarNumero, async function (req, res) {
        const services = require("./../services/cuponesServices")
        const response = await services.getCuponById(req.params.id)
        res.status(response.status).send(response.result)
    })

    app.post("/cupones", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/cuponesServices")
        const response = await services.postCupon(req.body)
        res.status(response.status).send(response.result)
    })

    app.put("/cupones", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/cuponesServices")
        const response = await services.putCupon(req.body)
        res.status(response.status).send(response.result)
    })

    // "Desactivar" un cupón es simplemente editarlo con activo = 0 desde
    // el PUT de arriba. Igual dejamos el DELETE por si se quiere borrar
    // del todo (ej: un cupón cargado por error).
    app.delete("/cupones", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/cuponesServices")
        const response = await services.deleteCupon(req.body)
        res.status(response.status).send(response.result)
    })

    // Validar un cupón contra un subtotal, ANTES de confirmar la compra
    // (lo usa el checkout para mostrar el descuento en el resumen).
    // Requiere estar logueado, pero no ser admin: cualquier cliente puede
    // probar un código acá. body: { codigo, subtotal }
    app.post("/cupones/validar", verificarToken.verificar, async function (req, res) {
        const services = require("./../services/cuponesServices")
        const response = await services.validarCupon(req.body.codigo, req.body.subtotal)
        res.status(response.status).send(response.result)
    })

}