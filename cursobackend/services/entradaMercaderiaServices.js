const conn = require('../config/conn.js')

const entradaMercaderia = {

    async getEntradaMercaderia () {
        let sql = 'SELECT * FROM entrada_mercaderia'
        let resultado = await conn.query(sql)
        let response = {result: "No se encontraron registros", status: 204}
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status: 400}
        }else if (resultado.length > 0) {
            response = {result: resultado, status: 200}
        }
        return response
    },

    async getEntradaMercaderiaById(id) {
        let sql = `SELECT * FROM entrada_mercaderia WHERE id = ?`
        let resultado = await conn.query(sql, [id])
        let response = {result: "No se encontraron registros", status:204}
        if(resultado.code) {
            console.log(resultado)
            response = {result: "Error en la consulta SQL", status:400}
        }else if (resultado.length > 0) {
            response = {result: resultado, status:200}
        }
        return response
    },

    async postEntradaMercaderia(body) {
        let sql = `INSERT INTO entrada_mercaderia (producto_id,fecha,cantidad,costo) VALUES (?,?,?,?)`
        try {
            let resultado = await conn.query(sql,[body.producto_id, body.fecha, body.cantidad, body.costo])
            return {result: "Entrada de mercadería agregada correctamente", status:201, insertId: resultado.insertId}
        } catch (error) {
            console.log(error)
            return {result: "Error en la consulta SQL: " + error.message, status:400}
        }
    },

    async putEntradaMercaderia(body) {
        let sql = `UPDATE entrada_mercaderia SET producto_id = ?, fecha = ?, cantidad = ?, costo = ? WHERE id = ?`
        try {
            await conn.query(sql, [body.producto_id, body.fecha, body.cantidad, body.costo, body.id])
            return {result: "Entrada de mercadería modificada correctamente", status:202}
        } catch (error) {
            console.log(error)
            return {result: "Error en la consulta SQL: " + error.message, status:400}
        }
    },

    async deleteEntradaMercaderia(body) {
        let sql = `DELETE FROM entrada_mercaderia WHERE id = ?`
        try {
            await conn.query(sql, [body.id])
            return {result: "Entrada de mercadería eliminada correctamente", status: 202}
        } catch (error) {
            console.log(error)
            return {result: "Error en la consulta SQL: " + error.message, status:400}
        }
    }

}

module.exports = entradaMercaderia