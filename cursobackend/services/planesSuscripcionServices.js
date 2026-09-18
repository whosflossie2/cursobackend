const conn = require('../config/conn.js')

const FRECUENCIAS_VALIDAS = ['semanal', 'quincenal', 'mensual']

// El formulario del admin manda "activo" como texto ('0'/'1'/'true'/'false',
// según el navegador), no como un booleano real. Number(...) interpreta
// todas esas variantes razonablemente: Number(false) = 0, Number('0') = 0,
// Number('1') = 1, Number(true) = 1. Si no viene nada, por defecto activo.
function activoComoNumero(valor) {
    if (valor === undefined || valor === null || valor === '') return 1
    return Number(valor) === 0 || valor === 'false' ? 0 : 1
}

const planesSuscripcion = {

    // Público: solo los planes activos, para mostrar en /suscripciones
    async getPlanes() {
        let sql = 'SELECT * FROM planes_suscripcion WHERE activo = 1 ORDER BY precio ASC'
        let resultado = await conn.query(sql)
        let response = { result: "No hay planes disponibles", status: 204 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.length > 0) {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    // Admin: todos los planes, incluidos los inactivos (para poder reactivarlos)
    async getPlanesAdmin() {
        let sql = 'SELECT * FROM planes_suscripcion ORDER BY id DESC'
        let resultado = await conn.query(sql)
        let response = { result: "No hay planes cargados", status: 204 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.length > 0) {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    async getPlanById(id) {
        let sql = 'SELECT * FROM planes_suscripcion WHERE id = ?'
        let resultado = await conn.query(sql, [id])
        let response = { result: "No se encontró ese plan", status: 204 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.length > 0) {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    async postPlan(body) {
        if (!body.nombre || !body.frecuencia || !body.gramos || !body.precio) {
            return { result: "Faltan datos del plan (nombre, frecuencia, gramos, precio)", status: 400 }
        }
        if (!FRECUENCIAS_VALIDAS.includes(body.frecuencia)) {
            return { result: `La frecuencia debe ser una de: ${FRECUENCIAS_VALIDAS.join(', ')}`, status: 400 }
        }

        let sql = `INSERT INTO planes_suscripcion (nombre, descripcion, frecuencia, gramos, precio, activo)
                    VALUES (?, ?, ?, ?, ?, ?)`
        let resultado = await conn.query(sql, [
            body.nombre,
            body.descripcion || null,
            body.frecuencia,
            body.gramos,
            body.precio,
            activoComoNumero(body.activo),
        ])
        let response = { result: "Plan creado correctamente", status: 201 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        }
        return response
    },

    async putPlan(body) {
        if (!body.id) {
            return { result: "Falta el id del plan", status: 400 }
        }
        if (body.frecuencia && !FRECUENCIAS_VALIDAS.includes(body.frecuencia)) {
            return { result: `La frecuencia debe ser una de: ${FRECUENCIAS_VALIDAS.join(', ')}`, status: 400 }
        }

        let sql = `UPDATE planes_suscripcion
                    SET nombre = ?, descripcion = ?, frecuencia = ?, gramos = ?, precio = ?, activo = ?
                    WHERE id = ?`
        let resultado = await conn.query(sql, [
            body.nombre, body.descripcion || null, body.frecuencia,
            body.gramos, body.precio, activoComoNumero(body.activo), body.id,
        ])
        let response = { result: "Plan modificado correctamente", status: 202 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.affectedRows === 0) {
            response = { result: "No se encontró ese plan", status: 404 }
        }
        return response
    },

    // Baja lógica: si desactiváramos por DELETE real rompería las
    // suscripciones ya existentes que apuntan a este plan (FK). En vez de
    // eso, lo marcamos como inactivo: deja de listarse para nuevas
    // suscripciones pero las que ya lo tenían siguen funcionando.
    async deletePlan(body) {
        let sql = `UPDATE planes_suscripcion SET activo = 0 WHERE id = ?`
        let resultado = await conn.query(sql, [body.id])
        let response = { result: "Plan desactivado correctamente", status: 202 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.affectedRows === 0) {
            response = { result: "No se encontró ese plan", status: 404 }
        }
        return response
    },

}

module.exports = planesSuscripcion