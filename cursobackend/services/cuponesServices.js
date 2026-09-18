const conn = require('../config/conn.js')

const TIPOS_VALIDOS = ['porcentaje', 'monto_fijo']

const cupones = {

    async getCupones() {
        let sql = 'SELECT * FROM cupones ORDER BY id DESC'
        let resultado = await conn.query(sql)
        let response = { result: "No se encontraron registros", status: 204 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.length > 0) {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    async getCuponById(id) {
        let sql = 'SELECT * FROM cupones WHERE id = ?'
        let resultado = await conn.query(sql, [id])
        let response = { result: "No se encontraron registros", status: 204 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.length > 0) {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    async postCupon(body) {
        if (!body.codigo || !body.codigo.trim()) {
            return { result: "Falta el código del cupón", status: 400 }
        }
        if (!TIPOS_VALIDOS.includes(body.tipo_descuento)) {
            return { result: `El tipo de descuento debe ser uno de: ${TIPOS_VALIDOS.join(', ')}`, status: 400 }
        }
        if (!body.valor || Number(body.valor) <= 0) {
            return { result: "El valor del descuento debe ser mayor a 0", status: 400 }
        }
        if (body.tipo_descuento === 'porcentaje' && Number(body.valor) > 100) {
            return { result: "Un descuento por porcentaje no puede ser mayor a 100", status: 400 }
        }

        let sql = `INSERT INTO cupones (codigo, tipo_descuento, valor, fecha_vencimiento, activo) VALUES (?, ?, ?, ?, ?)`
        let resultado = await conn.query(sql, [
            body.codigo.trim().toUpperCase(),
            body.tipo_descuento,
            body.valor,
            body.fecha_vencimiento || null,
            body.activo === undefined ? 1 : Number(body.activo),
        ])
        let response = { result: "Cupón agregado correctamente", status: 201 }
        if (resultado.code) {
            response = resultado.code === 'ER_DUP_ENTRY'
                ? { result: "Ya existe un cupón con ese código", status: 400 }
                : { result: "Error en la consulta SQL", status: 400 }
        }
        return response
    },

    async putCupon(body) {
        if (!TIPOS_VALIDOS.includes(body.tipo_descuento)) {
            return { result: `El tipo de descuento debe ser uno de: ${TIPOS_VALIDOS.join(', ')}`, status: 400 }
        }
        let sql = `UPDATE cupones SET codigo = ?, tipo_descuento = ?, valor = ?, fecha_vencimiento = ?, activo = ? WHERE id = ?`
        let resultado = await conn.query(sql, [
            body.codigo.trim().toUpperCase(),
            body.tipo_descuento,
            body.valor,
            body.fecha_vencimiento || null,
            Number(body.activo),
            body.id,
        ])
        let response = { result: "Cupón modificado correctamente", status: 202 }
        if (resultado.code) {
            response = resultado.code === 'ER_DUP_ENTRY'
                ? { result: "Ya existe un cupón con ese código", status: 400 }
                : { result: "Error en la consulta SQL", status: 400 }
        }
        return response
    },

    async deleteCupon(body) {
        let sql = `DELETE FROM cupones WHERE id = ?`
        let resultado = await conn.query(sql, [body.id])
        let response = { result: "Cupón eliminado correctamente", status: 202 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        }
        return response
    },

    // Valida un código de cupón contra un subtotal, SIN registrar nada.
    // La usan tanto el checkout (para mostrar el descuento antes de pagar)
    // como ventasServices.postVentas (para no confiar nunca en el descuento
    // que calculó el frontend, sino recalcularlo del lado del servidor).
    async validarCupon(codigo, subtotal) {
        if (!codigo || !String(codigo).trim()) {
            return { result: { valido: false, mensaje: "Ingresá un código de cupón" }, status: 200 }
        }

        let sql = 'SELECT * FROM cupones WHERE codigo = ?'
        let resultado = await conn.query(sql, [String(codigo).trim().toUpperCase()])
        if (resultado.code) {
            return { result: "Error en la consulta SQL", status: 400 }
        }

        const cupon = resultado[0]
        if (!cupon) {
            return { result: { valido: false, mensaje: "El cupón no existe" }, status: 200 }
        }
        if (!cupon.activo) {
            return { result: { valido: false, mensaje: "El cupón ya no está activo" }, status: 200 }
        }
        if (cupon.fecha_vencimiento) {
            const hoy = new Date().toISOString().slice(0, 10)
            if (String(cupon.fecha_vencimiento).slice(0, 10) < hoy) {
                return { result: { valido: false, mensaje: "El cupón está vencido" }, status: 200 }
            }
        }

        const subtotalNum = Number(subtotal) || 0
        let descuento = cupon.tipo_descuento === 'porcentaje'
            ? subtotalNum * (Number(cupon.valor) / 100)
            : Number(cupon.valor)

        // Nunca descontamos más que el subtotal (así el total no puede
        // quedar negativo con un cupón de monto fijo grande).
        descuento = Math.max(0, Math.min(descuento, subtotalNum))
        descuento = Math.round(descuento * 100) / 100

        return {
            result: {
                valido: true,
                codigo: cupon.codigo,
                tipo_descuento: cupon.tipo_descuento,
                valor: Number(cupon.valor),
                descuento,
                mensaje: "Cupón aplicado correctamente",
            },
            status: 200,
        }
    },

}

module.exports = cupones