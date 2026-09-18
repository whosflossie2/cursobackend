const conn = require('../config/conn.js')

const florencia = {
    async getFlorencia() {
        let sql = 'SELECT * FROM florencia'
        try {
            let resultado = await conn.query(sql)
            if(resultado.length > 0) {
                return { result: resultado, status: 200}
            }
            return { result: "No se encontraron registros", status: 204 }
        } catch (error) {
            console.log(error)
            return { result: "Error en la consulta SQL:" + error.message, status: 400}
        }
    },

    async getFlorenciaById (id) {
        let sql = 'SELECT * FROM florencia WHERE id = ?'
        let resultado = await conn.query(sql, [id])
        let response = {result: "No se encontraron registros", status: 204}
        if(resultado.code) {
            console.log(resultado)
            response = {result: "Error en la consulta SQL", status: 400}
        }else if (resultado.length > 0) {
            response = {result: resultado, status: 200}
        }
        return response
    },
    async postFlorencia (body) {
        if(!body.contenido) {
            return { result: "Falta 'contenido'", status: 400}
        }
        let sql = 'INSERT INTO florencia (contenido) VALUES (?)'
        console.log(sql)
        let resultado = await conn.query(sql, [body.contenido])
        let response = {result: "Contenido del alumno agregado correctamente", status: 201}
        console.log(resultado)
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status: 400}
        }
        return response
    },
    async putFlorencia(body) {
        if(!body.contenido) {
            return { result: "Falta 'contenido'", status: 400}
        }
        if(!body.id) {
            return { result: "Falta 'id'", status: 400}
        }
        let sql = 'UPDATE florencia SET contenido= ? WHERE id = ?'
        let resultado = await conn.query(sql, [body.contenido, body.id])
        let response = {result: "Contenido actualizado correctamente", status: 200}
        if(resultado.code) {
            response = {result:"Error consulta SQL", status: 400}
        }
        return response
    },
        async deleteFlorencia(body) {
            if(!body.id) {
                return { result: "Falta id", status: 400}
            }
            let sql = `DELETE FROM florencia WHERE id = ?`
            let resultado = await conn.query(sql, [body.id])
            let response = {result: "Eliminado correctamente", status: 200}
            if(resultado.code) {
                response = {result: "Error en la consulta SQL", status:400}
            }
            return response
        } 


}

module.exports = florencia