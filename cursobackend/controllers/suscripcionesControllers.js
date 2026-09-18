module.exports = function (app) {

    const verificarToken = require("../middleware/verificarToken")
    const jwt = require('jsonwebtoken')
    require('dotenv').config()
    const secret = process.env.SECRET

    // Admin: todas las suscripciones
    app.get("/suscripciones", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/suscripcionesServices")
        const response = await services.getSuscripciones()
        res.status(response.status).send(response.result)
    })

    // "Mis suscripciones": del cliente logueado
    app.get("/mis-suscripciones", verificarToken.verificar, async function (req, res) {
        const payload = jwt.verify(req.headers.authorization, secret)
        const services = require("./../services/suscripcionesServices")
        const response = await services.getSuscripcionesByClienteId(payload.cliente_id)
        res.status(response.status).send(response.result)
    })

    app.get("/mis-suscripciones/:id", verificarToken.verificar, async function (req, res) {
        const payload = jwt.verify(req.headers.authorization, secret)
        const services = require("./../services/suscripcionesServices")
        const response = await services.getSuscripcionDeCliente(req.params.id, payload.cliente_id)
        res.status(response.status).send(response.result)
    })

    // Crear suscripción: requiere estar logueado (el cliente_id sale del
    // token, nunca del body, para que nadie cree una suscripción a nombre
    // de otro cliente).
    app.post("/suscripciones", verificarToken.verificar, async function (req, res) {
        const payload = jwt.verify(req.headers.authorization, secret)
        const services = require("./../services/suscripcionesServices")
        const response = await services.postSuscripcion(payload.cliente_id, req.body)
        res.status(response.status).send(response.result)
    })

    // Pausar / reactivar / cancelar la propia suscripción. Body: { id, estado }
    app.put("/mis-suscripciones/estado", verificarToken.verificar, async function (req, res) {
        const payload = jwt.verify(req.headers.authorization, secret)
        const services = require("./../services/suscripcionesServices")
        const response = await services.putEstadoSuscripcion(payload.cliente_id, req.body)
        res.status(response.status).send(response.result)
    })

    // Lo mismo, pero desde el admin y sobre CUALQUIER suscripción.
    // Body: { id, estado }
    app.put("/suscripciones/estado", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/suscripcionesServices")
        const response = await services.putEstadoSuscripcionAdmin(req.body)
        res.status(response.status).send(response.result)
    })

    app.delete("/suscripciones", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/suscripcionesServices")
        const response = await services.deleteSuscripcion(req.body)
        res.status(response.status).send(response.result)
    })

}