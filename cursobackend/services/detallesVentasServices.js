const conn = require('../config/conn.js')

const detallesVentas = {

    async getDetallesVentas () {
        let sql = 'SELECT * FROM detalles_ventas'
        let resultado = await conn.query(sql)
        let response = {result: "No se encontraron registros", status: 204}
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status: 400}
        }else if (resultado.length > 0) {
            response = {result: resultado, status: 200}
        }
        return response
    },
     async getDetallesVentasByVentaId (venta_id) {
        // JOIN con productos para traer el nombre (antes solo traía
        // producto_id, y había que adivinar de qué producto se trataba).
        let sql = `
            SELECT dv.*, p.nombre AS producto_nombre
            FROM detalles_ventas dv
            JOIN productos p ON p.id = dv.producto_id
            WHERE dv.venta_id = ?
        `
        let resultado = await conn.query(sql, [venta_id])
        let response = {result: "No se encontraron detalles", status: 204}
        console.log (venta_id)
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status: 400}
        }else if (resultado.length > 0) {
            response = {result: resultado, status: 200}
        }
        return response
    },

    async getDetallesVentasById(id) {
        let sql = `SELECT * FROM detalles_ventas WHERE id = ?`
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

    async postDetallesVentas(body, venta_id) {
        console.log("Entre")
        let sql = `INSERT INTO detalles_ventas (venta_id,producto_id,cantidad,precio) VALUES (?,?,?,?)`
        console.log(sql)
        let resultado = await conn.query(sql,[venta_id, body.producto_id, body.cantidad, body.precio])
        let response = {result: "Detalle de venta agregado correctamente", status:201}
        console.log(resultado)
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status:400}
        }
        return response
    },

    async putDetallesVentas(body) {
        let sql = `UPDATE detalles_ventas SET venta_id = ?, producto_id = ?, cantidad = ?, precio = ? WHERE id = ?`
        let resultado = await conn.query(sql, [body.venta_id, body.producto_id, body.cantidad, body.precio, body.id])
        let response = {result: "Detalle de venta modificado correctamente", status:202}
        if(resultado.code) {
            response = {result:"Error consulta SQL", status:400}
        }
        return response
    },

    async deleteDetallesVentas(body) {
        let sql = `DELETE FROM detalles_ventas WHERE id = ?`
        let resultado = await conn.query(sql, [body.id])
        let response = {result: "Detalle de venta eliminado correctamente", status: 202}
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status:400}
        }
        return response
    }

}

module.exports = detallesVentas