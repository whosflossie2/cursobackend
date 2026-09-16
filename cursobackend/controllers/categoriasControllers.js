const verificarGet = require("./../middleware/verificarGet")
const verificarToken = require("./../middleware/verificarToken")


module.exports = function (app) {

    // Obtener todas las categorías (requiere estar logueado)
    app.get("/categorias", async function (req, res) {
        const services = require("./../services/categoriasServices")
        const response = await services.getCategorias()
        res.status(response.status).send(response.result)
    })

    // Obtener una categoría por id (requiere estar logueado + id numérico)
    app.get("/categorias/:id", verificarGet.verificarNumero, async function (req, res) {
        const services = require("./../services/categoriasServices")
        const response = await services.getCategoriaById(req.params.id)
        res.status(response.status).send(response.result)
    })

    // Crear categoría (requiere estar logueado + ser admin)
    app.post("/categorias", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/categoriasServices")
        const response = await services.postCategoria(req.body)
        res.status(response.status).send(response.result)
    })

    // Editar categoría (requiere estar logueado + ser admin)
    app.put("/categorias", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/categoriasServices")
        const response = await services.putCategoria(req.body)
        res.status(response.status).send(response.result)
    })

    // Borrar categoría (requiere estar logueado + ser admin)
    app.delete("/categorias", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("./../services/categoriasServices")
        const response = await services.deleteCategoria(req.body)
        res.status(response.status).send(response.result)
    })

}