const conn = require('../config/conn.js')

const ESTADOS_VALIDOS = ['activa', 'pausada', 'cancelada']
const DIAS_POR_FRECUENCIA = { semanal: 7, quincenal: 14, mensual: 30 }

function calcularProximaEntrega(frecuencia) {
    const dias = DIAS_POR_FRECUENCIA[frecuencia] || 30
    const fecha = new Date()
    fecha.setDate(fecha.getDate() + dias)
    return fecha.toISOString().slice(0, 10) // formato YYYY-MM-DD
}

const suscripciones = {

    // Admin: todas las suscripciones, con nombre de plan y del cliente
    async getSuscripciones() {
        let sql = `SELECT s.*, p.nombre AS plan_nombre, p.frecuencia, p.gramos, p.precio
                    FROM suscripciones s
                    JOIN planes_suscripcion p ON p.id = s.plan_id
                    ORDER BY s.fecha_inicio DESC`
        let resultado = await conn.query(sql)
        let response = { result: "No hay suscripciones cargadas", status: 204 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.length > 0) {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    // "Mis suscripciones": las del cliente logueado (según el token, nunca
    // según un id que venga en la URL — mismo criterio que /mis-pedidos).
    async getSuscripcionesByClienteId(cliente_id) {
        let sql = `SELECT s.*, p.nombre AS plan_nombre, p.frecuencia, p.gramos, p.precio
                    FROM suscripciones s
                    JOIN planes_suscripcion p ON p.id = s.plan_id
                    WHERE s.cliente_id = ?
                    ORDER BY s.fecha_inicio DESC`
        let resultado = await conn.query(sql, [cliente_id])
        let response = { result: [], status: 200 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    async getSuscripcionDeCliente(id, cliente_id) {
        let sql = `SELECT s.*, p.nombre AS plan_nombre, p.frecuencia, p.gramos, p.precio
                    FROM suscripciones s
                    JOIN planes_suscripcion p ON p.id = s.plan_id
                    WHERE s.id = ? AND s.cliente_id = ?`
        let resultado = await conn.query(sql, [id, cliente_id])
        if (resultado.code) {
            return { result: "Error en la consulta SQL", status: 400 }
        }
        if (resultado.length === 0) {
            return { result: "No se encontró esa suscripción", status: 404 }
        }
        return { result: resultado[0], status: 200 }
    },

    // Crea la suscripción. El precio y la frecuencia se toman SIEMPRE del
    // plan guardado en la base (nunca del body), igual que en ventasServices
    // con el precio de los productos — así nadie puede mandar un precio
    // manipulado desde el frontend.
    async postSuscripcion(cliente_id, body) {
        const camposObligatorios = ['plan_id', 'nombre', 'apellido', 'email', 'telefono', 'tipo_envio', 'metodo_pago']
        for (const campo of camposObligatorios) {
            if (!body[campo]) {
                return { result: `Falta el campo "${campo}"`, status: 400 }
            }
        }

        const tiposEnvioValidos = ['domicilio', 'retiro']
        if (!tiposEnvioValidos.includes(body.tipo_envio)) {
            return { result: 'El tipo de envío debe ser "domicilio" o "retiro"', status: 400 }
        }

        const metodosPagoValidos = ['mercado_pago', 'red_cobranza']
        if (!metodosPagoValidos.includes(body.metodo_pago)) {
            return { result: 'El método de pago debe ser "mercado_pago" o "red_cobranza"', status: 400 }
        }

        if (body.tipo_envio === 'domicilio' && (!body.departamento || !body.ciudad || !body.direccion || !body.numero)) {
            return { result: 'Para envío a domicilio faltan departamento, ciudad, dirección o número', status: 400 }
        }

        const planesServices = require('./planesSuscripcionServices')
        const planResponse = await planesServices.getPlanById(body.plan_id)
        if (planResponse.status !== 200) {
            return { result: "El plan elegido no existe", status: 404 }
        }
        const plan = planResponse.result[0]
        if (!plan.activo) {
            return { result: "Ese plan ya no está disponible", status: 400 }
        }

        const proximaEntrega = calcularProximaEntrega(plan.frecuencia)

        let sql = `INSERT INTO suscripciones (
            cliente_id, plan_id, estado, tipo_envio, departamento, ciudad,
            direccion, numero, apartamento, metodo_pago, nombre_cliente,
            apellido_cliente, email_cliente, telefono_cliente, proxima_entrega
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
        let resultado = await conn.query(sql, [
            cliente_id, body.plan_id, 'activa', body.tipo_envio,
            body.tipo_envio === 'domicilio' ? body.departamento : null,
            body.tipo_envio === 'domicilio' ? body.ciudad : null,
            body.tipo_envio === 'domicilio' ? body.direccion : null,
            body.tipo_envio === 'domicilio' ? body.numero : null,
            body.tipo_envio === 'domicilio' ? (body.apartamento || null) : null,
            body.metodo_pago, body.nombre, body.apellido, body.email, body.telefono,
            proximaEntrega,
        ])

        if (resultado.code) {
            return { result: "Error en la consulta SQL", status: 400 }
        }

        return {
            result: {
                id: resultado.insertId,
                plan: plan.nombre,
                precio: plan.precio,
                frecuencia: plan.frecuencia,
                proxima_entrega: proximaEntrega,
                mensaje: "Suscripción creada correctamente",
            },
            status: 201,
        }
    },

    // Pausar/cancelar/reactivar la PROPIA suscripción (nunca de otro
    // cliente, sin importar qué id venga en el body).
    async putEstadoSuscripcion(cliente_id, body) {
        if (!ESTADOS_VALIDOS.includes(body.estado)) {
            return { result: `Estado inválido. Debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`, status: 400 }
        }
        let sql = `UPDATE suscripciones SET estado = ? WHERE id = ? AND cliente_id = ?`
        let resultado = await conn.query(sql, [body.estado, body.id, cliente_id])
        let response = { result: "Suscripción actualizada", status: 202 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.affectedRows === 0) {
            response = { result: "No se encontró esa suscripción", status: 404 }
        }
        return response
    },

    // Igual que arriba, pero para el admin: puede cambiar el estado de
    // CUALQUIER suscripción (por ejemplo, si el cliente llama por teléfono
    // a pedir que le pausen la entrega), sin el filtro por cliente_id.
    async putEstadoSuscripcionAdmin(body) {
        if (!ESTADOS_VALIDOS.includes(body.estado)) {
            return { result: `Estado inválido. Debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`, status: 400 }
        }
        let sql = `UPDATE suscripciones SET estado = ? WHERE id = ?`
        let resultado = await conn.query(sql, [body.estado, body.id])
        let response = { result: "Suscripción actualizada", status: 202 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.affectedRows === 0) {
            response = { result: "No se encontró esa suscripción", status: 404 }
        }
        return response
    },

    async deleteSuscripcion(body) {
        let sql = `DELETE FROM suscripciones WHERE id = ?`
        let resultado = await conn.query(sql, [body.id])
        let response = { result: "Suscripción eliminada correctamente", status: 202 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        }
        return response
    },

}

module.exports = suscripciones