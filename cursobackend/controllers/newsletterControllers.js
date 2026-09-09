module.exports = function (app) {

    // Suscribirse al club (formulario del footer, público, sin token)
    app.post("/newsletter", async function (req, res) {
        const services = require("./../services/newsletterServices")
        const response = await services.postSuscriptor(req.body)
        res.status(response.status).send(response.result)
    })

    // Listar suscriptores (para uso interno/admin)
    app.get("/newsletter", async function (req, res) {
        const services = require("./../services/newsletterServices")
        const response = await services.getSuscriptores()
        res.status(response.status).send(response.result)
    })

}