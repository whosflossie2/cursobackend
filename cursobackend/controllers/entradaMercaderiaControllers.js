const verificarToken = require("../middleware/verificarToken")

module.exports = function (app) {

        // Toda esta ruta es de gestión interna de stock (compras a
        // proveedores), por eso queda protegida entera para admins.
        app.get("/entradaMercaderia", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("../services/entradaMercaderiaServices")
            const response = await services.getEntradaMercaderia()
            res.status(response.status).send(response.result)
        })

        app.get("/entradaMercaderia/:id", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("../services/entradaMercaderiaServices")
            const response = await services.getEntradaMercaderiaById(req.params.id)
            res.status(response.status).send(response.result)
        })

        app.post("/entradaMercaderia", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            console.log("Estoy en el controlador")
            const services = require("../services/entradaMercaderiaServices")
            const response = await services.postEntradaMercaderia(req.body)
            res.status(response.status).send(response.result)
        })

        app.put("/entradaMercaderia", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("../services/entradaMercaderiaServices")
            const response = await services.putEntradaMercaderia(req.body)
            res.status(response.status).send(response.result)
        })

        app.delete("/entradaMercaderia", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("../services/entradaMercaderiaServices")
            const response = await services.deleteEntradaMercaderia(req.body)
            res.status(response.status).send(response.result)
        })

    }