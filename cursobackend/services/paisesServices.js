const conn = require('../config/conn.js')

const paises = {

    async getPaises() {
        let sql = 'SELECT * FROM paises'
        try {
            let resultado = await conn.query(sql)
            if (resultado.length > 0) {
                return { result: resultado, status: 200 }
            }
            return { result: "No se encontraron registros", status: 204 }
        } catch (error) {
            console.log(error)
            return { result: "Error en la consulta SQL: " + error.message, status: 400 }
        }
    }

}

module.exports = paises