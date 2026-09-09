const verificarToken = require("../middleware/verificarToken")

module.exports = function (app) {

        // El checkout normal NO pasa por acá: ventasServices.postVentas ya
        // crea los detalles de venta directo, dentro de su propia
        // transacción. Estas rutas quedan solo para gestión/admin.
        app.get("/detallesVentas", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("../services/detallesVentasServices")
            const response = await services.getDetallesVentas()
            res.status(response.status).send(response.result)
        })

        app.get("/detallesVentas/:id", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("../services/detallesVentasServices")
            const response = await services.getDetallesVentasById(req.params.id)
            res.status(response.status).send(response.result)
        })

        app.post("/detallesVentas", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            console.log("Estoy en el controlador")
            const services = require("../services/detallesVentasServices")
            const response = await services.postDetallesVentas(req.body)
            res.status(response.status).send(response.result)
        })

        app.put("/detallesVentas", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("../services/detallesVentasServices")
            const response = await services.putDetallesVentas(req.body)
            res.status(response.status).send(response.result)
        })

        app.delete("/detallesVentas", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("../services/detallesVentasServices")
            const response = await services.deleteDetallesVentas(req.body)
            res.status(response.status).send(response.result)
        })

}