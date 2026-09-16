//creamos el módulo a exportar
//Al ser llamado en index.js recibe las capacidades de express, para ser utilizado
/*let verificarToken = require("./../middleware/verificarToken.js")
let verificarGet = require("./../middleware/verificarGet.js")*/

const verificarToken = require("../middleware/verificarToken")


module.exports = function (app) {

        // Creamos la ruta obtener todos los productos.
        app.get("/clientes", verificarToken.verificar, verificarToken.admin, async function (req, res) {
           
            const services = require("./../services/clientesServices")
         
            const response = await services.getClientes()
           
            res.status(response.status).send(response.result)
        })

        app.get("/cliente/:id", verificarToken.verificar, verificarToken.cliente, async function (req, res) {
           
            const services = require("./../services/clientesServices")
         
            const response = await services.getClienteById(req.params.id)
           
             res.status(response.status).send(response.result)
        })

        app.post("/clientes", verificarToken.verificar, verificarToken.admin, async function (req, res) {
           console.log("Estoy en el controlador")
            const services = require("./../services/clientesServices")
         
            const response = await services.postClientes(req.body)
           
             res.status(response.status).send(response.result)
        })

        app.put("/cliente", verificarToken.verificar, verificarToken.admin, async function (req, res) {
           
            const services = require("./../services/clientesServices")
         
            const response = await services.putCliente(req.body)
           
             res.status(response.status).send(response.result)
        })

         app.delete("/cliente", verificarToken.verificar, verificarToken.admin, async function (req, res) {
           
            const services = require("./../services/clientesServices")
         
            const response = await services.deleteCliente(req.body)
           
             res.status(response.status).send(response.result)
        })


}