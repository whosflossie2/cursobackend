module.exports = function (app) {

    const verificarToken = require("../middleware/verificarToken")

    // Público: los items activos que arma el navbar
    app.get("/nav-items", async function (req, res) {
        const services = require("../services/navItemsServices")
        const response = await services.getNavItems()
        res.status(response.status).send(response.result)
    })

    app.get("/nav-items/todos", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("../services/navItemsServices")
        const response = await services.getNavItemsAdmin()
        res.status(response.status).send(response.result)
    })

    app.post("/nav-items", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("../services/navItemsServices")
        const response = await services.postNavItem(req.body)
        res.status(response.status).send(response.result)
    })

    app.put("/nav-items", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("../services/navItemsServices")
        const response = await services.putNavItem(req.body)
        res.status(response.status).send(response.result)
    })

    app.delete("/nav-items", verificarToken.verificar, verificarToken.admin, async function (req, res) {
        const services = require("../services/navItemsServices")
        const response = await services.deleteNavItem(req.body)
        res.status(response.status).send(response.result)
    })

}