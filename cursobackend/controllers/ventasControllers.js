module.exports = function (app) {

        const verificarToken = require("../middleware/verificarToken")
        const jwt = require('jsonwebtoken')
        require('dotenv').config()
        const secret = process.env.SECRET

        // Listado y detalle "sin filtrar" de ventas: son datos de admin
        // (nombre, email, teléfono, dirección de cualquier cliente), por
        // eso van protegidas. Los clientes usan /mis-pedidos en cambio.
        app.get("/ventas", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("./../services/ventasServices")
            const response = await services.getVentas()
            res.status(response.status).send(response.result)
        })

        app.get("/ventas/:id", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("./../services/ventasServices")
            const response = await services.getVentasById(req.params.id)
            res.status(response.status).send(response.result)
        })

        // "Mis pedidos": los pedidos del cliente que está logueado. Usamos
        // el cliente_id del TOKEN (no de la URL), así nadie puede ver
        // pedidos de otra persona.
        app.get("/mis-pedidos", verificarToken.verificar, async function (req, res) {
            const payload = jwt.verify(req.headers.authorization, secret)
            const services = require("./../services/ventasServices")
            const response = await services.getVentasByClienteId(payload.cliente_id)
            res.status(response.status).send(response.result)
        })

        app.get("/mis-pedidos/:id", verificarToken.verificar, async function (req, res) {
            const payload = jwt.verify(req.headers.authorization, secret)
            const services = require("./../services/ventasServices")
            const response = await services.getVentaDeCliente(req.params.id, payload.cliente_id)
            res.status(response.status).send(response.result)
        })

        app.post("/ventas", async function (req, res) {
            console.log("Estoy en el controlador")
            const services = require("./../services/ventasServices")
            const response = await services.postVentas(req.body)
            res.status(response.status).send(response.result)
        })

        app.put("/ventas", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("./../services/ventasServices")
            const response = await services.putVentas(req.body)
            res.status(response.status).send(response.result)
        })

        // Cambiar solo el estado del pedido (pendiente -> pagado -> preparando
        // -> enviado -> entregado, o cancelado). Body: { id, estado }
        app.put("/ventas/estado", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("./../services/ventasServices")
            const response = await services.putEstadoVenta(req.body)
            res.status(response.status).send(response.result)
        })

        app.delete("/ventas", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("./../services/ventasServices")
            const response = await services.deleteVentas(req.body)
            res.status(response.status).send(response.result)
        })

}