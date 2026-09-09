//requerimos JWT
const jwt = require('jsonwebtoken')
//Tomamos la Clave secreta de las variables de entorno
require('dotenv').config();
const secret = process.env.SECRET;

const verificarToken = {
    verificar: (req, res, next) => {
        try {
            const token = req.headers.authorization
            const payload = jwt.verify(token, secret)

            if (Date.now() > payload.exp) {
                return res.status(401).send({ error: "token expired" })
            }
            next();
        } catch (error) {
            res.status(401).send("hay un error")
        }
    },
    admin: (req, res, next) => {
        const token = req.headers.authorization
        const payload = jwt.verify(token, secret)

        if (payload.rol != 1) {
            return res.status(401).send({ error: "Usuario debe de ser admin"})
        }
        next();
    },
       cliente: (req, res, next) => {
        const token = req.headers.authorization
        const payload = jwt.verify(token, secret)

        if (payload.cliente_id != req.params.id) {
            return res.status(401).send({ error: "No puedes acceder a datos de otros usuarios"})
        }
        next();
    }
}


module.exports = verificarToken