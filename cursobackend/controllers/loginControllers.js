//creamos el modulo a exportar
//Al ser llamado en index.js recibe las capacidades de express, para se utilizado
module.exports = function (app) {
    app.post("/login", async function(req, res) {
        //tomamos datos del body
        const validar = req.body
        const login = require("../services/loginServices")
        const response = await login.login(validar)
        if (response.error) {
            res.status(response.status).send(response.error)
        } else{
            res.status(response.status).send(response.result)
        }
    })
    app.post("/register", async function(req, res) {
        //tomamos datos del body
        const validar = req.body
        const login = require("../services/loginServices")
        const response = await login.register(validar)
        if (response.error) {
            res.status(response.status).send(response.error)
        } else{
            res.status(response.status).send({ "result" : response.result})
        }
    })

    // Paso 1 de "olvidé mi contraseña": recibe el email, manda el correo
    // con el link (si el email existe). Body: { email }
    app.post("/recuperar-password", async function(req, res) {
        const login = require("../services/loginServices")
        const response = await login.solicitarRecuperacion(req.body)
        if (response.error) {
            res.status(response.status).send(response.error)
        } else {
            res.status(response.status).send(response.result)
        }
    })

    // Paso 2: el usuario llega desde el link del correo con el token, y
    // manda la contraseña nueva. Body: { token, password }
    app.post("/restablecer-password", async function(req, res) {
        const login = require("../services/loginServices")
        const response = await login.restablecerPassword(req.body)
        if (response.error) {
            res.status(response.status).send(response.error)
        } else {
            res.status(response.status).send(response.result)
        }
    })
}