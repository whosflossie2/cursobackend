const conn = require('../config/conn.js')

const entradaMercaderia = {

    async getEntradaMercaderia () {
        let sql = 'SELECT * FROM entrada_mercaderia ORDER BY fecha DESC, id DESC'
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

    // Guardamos también el distribuidor/proveedor que trajo la mercadería.
    // Es lo que después usa el reporte "ventas por distribuidor" para saber
    // qué productos vinieron de quién. Si no se completa, queda en NULL.
    //
    // Además de registrar la entrada, le SUMAMOS la cantidad al stock real
    // del producto (antes esto quedaba solo anotado y había que ir a
    // "Productos" a cargar el stock a mano) y reseteamos el aviso de
    // "stock bajo" — reponer es justamente el momento en que ese aviso
    // deja de tener sentido hasta la próxima vez que vuelva a bajar.
    async postEntradaMercaderia(body) {
        try {
            const insertId = await conn.transaction(async (query) => {
                const resultado = await query(
                    `INSERT INTO entrada_mercaderia (producto_id,proveedor,fecha,cantidad,costo) VALUES (?,?,?,?,?)`,
                    [body.producto_id, body.proveedor || null, body.fecha, body.cantidad, body.costo]
                )
                await query(
                    'UPDATE productos SET stock = stock + ?, alerta_stock_bajo_enviada = 0 WHERE id = ?',
                    [body.cantidad, body.producto_id]
                )
                return resultado.insertId
            })
            return {result: "Entrada de mercadería agregada correctamente", status:201, insertId}
        } catch (error) {
            console.log(error)
            return {result: "Error en la consulta SQL: " + error.message, status:400}
        }
    },

    // Si se edita una entrada ya cargada, hay que corregir el stock por la
    // DIFERENCIA (no volver a sumar todo de nuevo), y si además cambiaron
    // el producto, sacarle la cantidad vieja al producto anterior y
    // sumársela al nuevo.
    async putEntradaMercaderia(body) {
        try {
            await conn.transaction(async (query) => {
                const filas = await query(
                    'SELECT producto_id, cantidad FROM entrada_mercaderia WHERE id = ? FOR UPDATE',
                    [body.id]
                )
                const anterior = filas[0]
                if (!anterior) {
                    throw new Error('No se encontró esa entrada de mercadería')
                }

                await query(
                    `UPDATE entrada_mercaderia SET producto_id = ?, proveedor = ?, fecha = ?, cantidad = ?, costo = ? WHERE id = ?`,
                    [body.producto_id, body.proveedor || null, body.fecha, body.cantidad, body.costo, body.id]
                )

                if (Number(anterior.producto_id) === Number(body.producto_id)) {
                    const diferencia = Number(body.cantidad) - Number(anterior.cantidad)
                    await query('UPDATE productos SET stock = stock + ? WHERE id = ?', [diferencia, body.producto_id])
                } else {
                    await query('UPDATE productos SET stock = GREATEST(0, stock - ?) WHERE id = ?', [anterior.cantidad, anterior.producto_id])
                    await query('UPDATE productos SET stock = stock + ? WHERE id = ?', [body.cantidad, body.producto_id])
                }
                await query('UPDATE productos SET alerta_stock_bajo_enviada = 0 WHERE id = ?', [body.producto_id])
            })
            return {result: "Entrada de mercadería modificada correctamente", status:202}
        } catch (error) {
            console.log(error)
            return {result: "Error en la consulta SQL: " + error.message, status:400}
        }
    },

    // Si se borra una entrada cargada por error, le sacamos esa cantidad
    // al stock del producto (nunca por debajo de 0).
    async deleteEntradaMercaderia(body) {
        try {
            await conn.transaction(async (query) => {
                const filas = await query(
                    'SELECT producto_id, cantidad FROM entrada_mercaderia WHERE id = ? FOR UPDATE',
                    [body.id]
                )
                const entrada = filas[0]
                await query('DELETE FROM entrada_mercaderia WHERE id = ?', [body.id])
                if (entrada) {
                    await query('UPDATE productos SET stock = GREATEST(0, stock - ?) WHERE id = ?', [entrada.cantidad, entrada.producto_id])
                }
            })
            return {result: "Entrada de mercadería eliminada correctamente", status: 202}
        } catch (error) {
            console.log(error)
            return {result: "Error en la consulta SQL: " + error.message, status:400}
        }
    }

}

module.exports = entradaMercaderia