const verificarGet = require("./../middleware/verificarGet")
const verificarToken = require("./../middleware/verificarToken")

module.exports = function (app) {


        // Creamos la ruta obtener todos los productos.
        app.get("/productos", async function (req, res) {
            const services = require("./../services/productosServices")
            const response = await services.getProductos()
            res.status(response.status).send(response.result)
        })

        app.get("/productos/:id", verificarGet.verificarNumero, async function (req, res) {
            const services = require("./../services/productosServices")
            const response = await services.getProductosById(req.params.id)
             res.status(response.status).send(response.result)
        })

        app.post("/productos", verificarToken.verificar, verificarToken.admin, async function (req, res) {
           console.log("Estoy en el controlador")
            const services = require("./../services/productosServices")
            const response = await services.postProductos(req.body)
             res.status(response.status).send(response.result)
        })

        app.put("/productos", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("./../services/productosServices")
            const response = await services.putProductos(req.body)
             res.status(response.status).send(response.result)
        })

         app.delete("/productos", verificarToken.verificar, verificarToken.admin, async function (req, res) {
            const services = require("./../services/productosServices")
            const response = await services.deleteProductos(req.body)
             res.status(response.status).send(response.result)
        })


}