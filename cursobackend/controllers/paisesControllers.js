module.exports = function (app) {

    // Listar países (para mostrar el nombre en vez del id en los selects)
    app.get("/paises", async function (req, res) {
        const services = require("./../services/paisesServices")
        const response = await services.getPaises()
        res.status(response.status).send(response.result)
    })

}