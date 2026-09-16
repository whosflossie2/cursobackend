module.exports = function (app) {

    const verificarToken = require("../middleware/verificarToken")

    // Público: los planes que se muestran en /suscripciones del sitio
    app.get("/planes-suscripcion", async function (req, res) {
        const services = require("./../services/planesSuscripcionServices")
        const response = await services.getPlanes()
        res.status(response.status).send(response.result)
    })

    // Admin: incluye planes inactivos, para el panel
    app.get("/planes-suscripcion/todos", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/planesSuscripcionServices")
        const response = await services.getPlanesAdmin()
        res.status(response.status).send(response.result)
    })

    app.get("/planes-suscripcion/:id", async function (req, res) {
        const services = require("./../services/planesSuscripcionServices")
        const response = await services.getPlanById(req.params.id)
        res.status(response.status).send(response.result)
    })

    app.post("/planes-suscripcion", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/planesSuscripcionServices")
        const response = await services.postPlan(req.body)
        res.status(response.status).send(response.result)
    })

    app.put("/planes-suscripcion", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/planesSuscripcionServices")
        const response = await services.putPlan(req.body)
        res.status(response.status).send(response.result)
    })

    app.delete("/planes-suscripcion", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/planesSuscripcionServices")
        const response = await services.deletePlan(req.body)
        res.status(response.status).send(response.result)
    })

}