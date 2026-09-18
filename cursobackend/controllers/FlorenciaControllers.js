module.exports = function (app) {

    app.get("/florencia", async function (req, res) {
        const services = require("../services/FlorenciaServices")
        const response = await services.getFlorencia()
        res.status(response.status).send(response.result)
    })

    app.get("/florencia/:id", async function (req, res) {
        const services = require("../services/FlorenciaServices")
        const response = await services.getFlorenciaById(req.params.id)
        res.status(response.status).send(response.result)
    })

    app.post("/florencia",async function (req, res) {
        const services = require("../services/FlorenciaServices")
        const response = await services.postFlorencia(req.body)
        res.status(response.status).send(response.result)  
    })

    app.put("/florencia", async function (req, res) {
        const services = require("../services/FlorenciaServices")
        const response = await services.putFlorencia(req.body)
        res.status(response.status).send(response.result)
    })

    app.delete("/florencia", async function (req, res) {
        const services = require("../services/FlorenciaServices")
        const response = await services.deleteFlorencia(req.body)
        res.status(response.status).send(response.result)
    })
}