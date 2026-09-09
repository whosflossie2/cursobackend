const conn = require('../config/conn.js')

// Tabla necesaria (crearla una sola vez en tu base "ecommerce"):
//
// CREATE TABLE newsletter (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     email VARCHAR(150) NOT NULL UNIQUE,
//     fecha DATETIME DEFAULT CURRENT_TIMESTAMP
// );

const newsletter = {

    async getSuscriptores() {
        let sql = 'SELECT * FROM newsletter ORDER BY fecha DESC'
        let resultado = await conn.query(sql)
        let response = { result: "No hay suscriptores todavía", status: 204 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.length > 0) {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    async postSuscriptor(body) {
        let response

        if (!body.email) {
            return { result: "Falta el email", status: 400 }
        }

        let sql = `INSERT INTO newsletter (email) VALUES (?)`
        let resultado = await conn.query(sql, [body.email])

        if (resultado.code === 'ER_DUP_ENTRY') {
            // Ya estaba suscripto: no es un error grave, avisamos con un
            // mensaje amigable en vez del error crudo de MySQL.
            response = { result: "Ese email ya está suscripto", status: 200 }
        } else if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else {
            response = { result: "Te sumaste al club correctamente", status: 201 }

            // Avisamos por correo que hay un nuevo suscriptor. Si el envío
            // falla no rompemos la respuesta: el email ya quedó guardado.
            try {
                const emailServices = require("../services/emailServices")
                await emailServices.enviarCorreoNuevoSuscriptor(body.email)
            } catch (error) {
                console.log("No se pudo enviar el aviso de nuevo suscriptor:", error.message)
            }
        }

        return response
    },

}

module.exports = newsletter