const conn = require('../config/conn.js')
const { calcularCostoEnvio } = require('../config/envio.js')

// Estados posibles de un pedido, en el orden esperado del flujo normal.
// "cancelado" puede pasar desde casi cualquier estado.
const ESTADOS_VALIDOS = ['pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado']

const ventas = {

    async getVentas () {
        let sql = 'SELECT * FROM ventas'
        let resultado = await conn.query(sql)
        let response
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status: 400}
        }else if (resultado.length > 0) {
            response = {result: resultado, status: 200}
        }else{
             response = {result: "No es lo tuyo", status:204}
        }
          return response
    },


    async getVentasById(id) {
        let sql = `SELECT * FROM ventas WHERE id = ?`
        let resultado = await conn.query(sql, [id])
        let response = {result: "No se encontraron registros", status:204}
        if(resultado.code) {
            console.log(resultado)
            response = {result: "Error en la consulta SQL", status:400}
        }else if (resultado.length > 0) {
            const services2 = require("../services/detallesVentasServices")
            const response2 = await services2.getDetallesVentasByVentaId(resultado[0].id)
            resultado[0].productos = Array.isArray(response2.result) ? response2.result : []

            // Traemos también nombre/email del cliente, para no tener que
            // hacer una segunda consulta desde el frontend.
            if (resultado[0].cliente_id) {
                const clientesServices = require("../services/clientesServices")
                const clienteResponse = await clientesServices.getClienteById(resultado[0].cliente_id)
                resultado[0].cliente = Array.isArray(clienteResponse.result) ? clienteResponse.result[0] : null
            }

            response = {result: resultado, status:200}
        }
        return response
    },

    // Pedidos de UN cliente en particular (para la sección "Mis pedidos" de
    // la tienda). No trae los productos de cada uno —eso solo hace falta
    // al entrar al detalle de un pedido puntual— para que la lista cargue
    // rápido.
    async getVentasByClienteId(cliente_id) {
        let sql = 'SELECT * FROM ventas WHERE cliente_id = ? ORDER BY fecha DESC'
        let resultado = await conn.query(sql, [cliente_id])
        let response = { result: [], status: 200 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    // El detalle de UN pedido, pero solo si es del cliente dueño del
    // token (nunca del id que venga en la URL) — así un cliente no puede
    // ver pedidos ajenos cambiando el número en la barra de direcciones.
    async getVentaDeCliente(id, cliente_id) {
        let sql = 'SELECT * FROM ventas WHERE id = ? AND cliente_id = ?'
        let resultado = await conn.query(sql, [id, cliente_id])
        if (resultado.code) {
            return { result: "Error en la consulta SQL", status: 400 }
        }
        if (resultado.length === 0) {
            return { result: "No se encontró ese pedido", status: 404 }
        }

        const detallesVentasServices = require("../services/detallesVentasServices")
        const response2 = await detallesVentasServices.getDetallesVentasByVentaId(resultado[0].id)
        resultado[0].productos = Array.isArray(response2.result) ? response2.result : []

        return { result: resultado[0], status: 200 }
    },

    // Crea la venta, sus detalles Y descuenta el stock de cada producto,
    // todo dentro de una misma transacción: si algún producto no tiene
    // stock suficiente, se deshace todo (no queda una venta "fantasma" ni
    // se descuenta stock de otros productos que sí tenían).
    //
    // El TOTAL se calcula acá adentro (subtotal de los productos + costo
    // de envío según el departamento) — nunca confiamos en un total que
    // venga armado desde el frontend, porque alguien podría manipularlo.
    //
    // El checkout completo manda, además de los productos:
    //   nombre, apellido, email, telefono          -> datos personales
    //   tipo_envio: "domicilio" | "retiro"          -> método de entrega
    //   departamento, ciudad, numero, apartamento   -> solo si es domicilio
    //   metodo_pago: "mercado_pago" | "red_cobranza"
    // Guardamos todo esto directo en la fila de "ventas" (una "foto" del
    // pedido en ese momento), así no depende de que el cliente no cambie
    // sus datos después.
    async postVentas(body) {
        if (!Array.isArray(body.productos) || body.productos.length === 0) {
            return { result: "La venta no tiene productos", status: 400 }
        }

        const camposObligatorios = ['nombre', 'apellido', 'email', 'telefono', 'tipo_envio', 'metodo_pago']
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

        // El domicilio necesita dirección completa; el retiro en local no.
        if (body.tipo_envio === 'domicilio' && (!body.departamento || !body.ciudad || !body.numero)) {
            return { result: 'Para envío a domicilio faltan departamento, ciudad o número', status: 400 }
        }

        // El subtotal/total se terminan de calcular DENTRO de la
        // transacción, con el precio real que está en la base — nunca con
        // el que venga en body.productos[].precio. Si confiáramos en ese
        // precio, cualquiera podría interceptar el request y comprar todo
        // a $1 cambiando el body antes de mandarlo.
        let subtotal = 0
        let costoEnvio = 0
        let descuento = 0
        let cuponAplicado = null
        let total = 0
        let productosConfirmados = []
        let productosQuedaronSinStock = []
        let productosStockBajo = []
        let ventaId

        try {
            ventaId = await conn.transaction(async (query) => {

                // 1) Verificamos stock Y tomamos el precio real de TODOS los
                // productos antes de tocar nada. "FOR UPDATE" bloquea esas
                // filas hasta que termine la transacción, para que dos
                // compras al mismo tiempo no vendan el mismo último
                // producto (ni calculen el precio con datos ya viejos).
                const productosConPrecioReal = []
                for (const item of body.productos) {
                    const filas = await query(
                        'SELECT nombre, stock, precio, stock_minimo, alerta_stock_bajo_enviada FROM productos WHERE id = ? FOR UPDATE',
                        [item.producto_id]
                    )
                    const producto = filas[0]
                    if (!producto) {
                        throw new Error(`El producto #${item.producto_id} no existe`)
                    }
                    if (producto.stock < item.cantidad) {
                        throw new Error(`Stock insuficiente de "${producto.nombre}" (quedan ${producto.stock})`)
                    }
                    const stockRestante = Number(producto.stock) - Number(item.cantidad)
                    productosConPrecioReal.push({
                        producto_id: item.producto_id,
                        cantidad: item.cantidad,
                        precio: Number(producto.precio), // precio de la BASE, no del body
                        nombre: producto.nombre, // para mostrarlo en el email de confirmación
                        stockRestante, // para avisar si queda en 0
                        stockMinimo: Number(producto.stock_minimo ?? 5),
                        alertaStockBajoEnviada: !!producto.alerta_stock_bajo_enviada,
                    })
                }

                // Ahora sí, con precios reales: subtotal, envío y total.
                subtotal = productosConPrecioReal.reduce(
                    (acumulado, item) => acumulado + item.precio * item.cantidad,
                    0
                )
                costoEnvio = body.tipo_envio === 'retiro' ? 0 : calcularCostoEnvio(body.departamento, subtotal)

                // El cupón se revalida ACÁ, con el subtotal real recién
                // calculado — nunca confiamos en el "descuento" que venga
                // del body, por la misma razón que no confiamos en el
                // precio de los productos.
                if (body.cupon_codigo) {
                    const cuponesServices = require('./cuponesServices')
                    const validacion = await cuponesServices.validarCupon(body.cupon_codigo, subtotal)
                    if (validacion.status !== 200 || !validacion.result?.valido) {
                        throw new Error(validacion.result?.mensaje || 'El cupón ingresado no es válido')
                    }
                    cuponAplicado = validacion.result
                    descuento = validacion.result.descuento
                }

                total = subtotal - descuento + costoEnvio
                productosConfirmados = productosConPrecioReal
                productosQuedaronSinStock = productosConPrecioReal.filter((item) => item.stockRestante <= 0)

                // "Stock bajo": quedó por encima de 0 pero por debajo (o
                // igual) del mínimo configurado, y todavía no le habíamos
                // avisado al admin desde la última vez que se repuso. Lo
                // marcamos ACÁ, dentro de la misma transacción, para que
                // si dos ventas bajan el stock casi al mismo tiempo, el
                // mail solo salga una vez (la segunda venta ya encuentra
                // el flag en 1).
                productosStockBajo = productosConPrecioReal.filter(
                    (item) => item.stockRestante > 0 && item.stockRestante <= item.stockMinimo && !item.alertaStockBajoEnviada
                )
                for (const item of productosStockBajo) {
                    await query('UPDATE productos SET alerta_stock_bajo_enviada = 1 WHERE id = ?', [item.producto_id])
                }

                // 2) Creamos la venta, arranca en estado "pendiente"
                const resultadoVenta = await query(
                    `INSERT INTO ventas (
                        cliente_id, total, estado, departamento, costo_envio,
                        tipo_envio, metodo_pago, cupon_codigo, descuento, nombre_cliente, apellido_cliente,
                        email_cliente, telefono_cliente, ciudad, numero, apartamento
                    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
                    [
                        body.cliente_id, total, 'pendiente', body.departamento || null, costoEnvio,
                        body.tipo_envio, body.metodo_pago, cuponAplicado ? cuponAplicado.codigo : null, descuento,
                        body.nombre, body.apellido,
                        body.email, body.telefono,
                        body.tipo_envio === 'domicilio' ? body.ciudad : null,
                        body.tipo_envio === 'domicilio' ? body.numero : null,
                        body.tipo_envio === 'domicilio' ? (body.apartamento || null) : null,
                    ]
                )
                const nuevaVentaId = resultadoVenta.insertId

                // 3) Creamos cada detalle y descontamos su stock — usando
                // siempre productosConPrecioReal (precio de la base), nunca
                // body.productos directo.
                for (const item of productosConPrecioReal) {
                    await query(
                        'INSERT INTO detalles_ventas (venta_id, producto_id, cantidad, precio) VALUES (?, ?, ?, ?)',
                        [nuevaVentaId, item.producto_id, item.cantidad, item.precio]
                    )
                    await query(
                        'UPDATE productos SET stock = stock - ? WHERE id = ?',
                        [item.cantidad, item.producto_id]
                    )
                }

                return nuevaVentaId
            })
        } catch (error) {
            console.log('No se pudo registrar la venta:', error.message)
            return { result: error.message || "Error en la consulta SQL", status: 400 }
        }

        // El correo de confirmación va DESPUÉS de que la transacción ya
        // confirmó (commit). Si el envío del correo falla, no queremos
        // deshacer una venta que ya se guardó bien.
        if (body.cliente_id) {
            try {
                const clientesServices = require("../services/clientesServices")
                const emailServices = require("../services/emailServices")
                const clienteResponse = await clientesServices.getClienteById(body.cliente_id)
                const cliente = Array.isArray(clienteResponse.result) ? clienteResponse.result[0] : null
                if (cliente && cliente.email) {
                    await emailServices.enviarCorreoCompra(cliente.email, {
                        productos: productosConfirmados,
                        subtotal,
                        costo_envio: costoEnvio,
                        descuento,
                        cupon_codigo: cuponAplicado ? cuponAplicado.codigo : null,
                        total,
                    })
                }
            } catch (error) {
                console.log("No se pudo enviar el correo de confirmación de compra:", error.message)
            }
        }

        // Si algún producto quedó en 0 (o menos) después de esta venta, le
        // avisamos al admin por mail. Igual que arriba, esto va DESPUÉS del
        // commit y no debe romper la respuesta de la venta si falla.
        if (productosQuedaronSinStock.length > 0) {
            try {
                const emailServices = require("../services/emailServices")
                for (const item of productosQuedaronSinStock) {
                    await emailServices.enviarCorreoSinStock({ id: item.producto_id, nombre: item.nombre })
                }
            } catch (error) {
                console.log("No se pudo enviar el aviso de producto sin stock:", error.message)
            }
        }

        // Idem para los que quedaron por debajo del mínimo pero sin llegar
        // a 0 todavía ("stock bajo"). El flag que evita repetir este mail
        // ya se guardó dentro de la transacción, arriba.
        if (productosStockBajo.length > 0) {
            try {
                const emailServices = require("../services/emailServices")
                for (const item of productosStockBajo) {
                    await emailServices.enviarCorreoStockBajo({
                        id: item.producto_id,
                        nombre: item.nombre,
                        stock: item.stockRestante,
                        stock_minimo: item.stockMinimo,
                    })
                }
            } catch (error) {
                console.log("No se pudo enviar el aviso de stock bajo:", error.message)
            }
        }

        return {
            result: {
                id: ventaId, subtotal, costo_envio: costoEnvio,
                descuento, cupon_codigo: cuponAplicado ? cuponAplicado.codigo : null, total,
                tipo_envio: body.tipo_envio, metodo_pago: body.metodo_pago,
                mensaje: "Venta agregada correctamente",
            },
            status: 201,
        }
    },

    async putVentas(body) {
        let sql = `UPDATE ventas SET cliente_id = ?, fecha = ?, total = ? WHERE id = ?`
        let resultado = await conn.query(sql, [body.cliente_id, body.fecha, body.total, body.id])
        let response = {result: "Venta modificada correctamente", status:202}
        if(resultado.code) {
            response = {result:"Error consulta SQL", status:400}
        }
        return response
    },

    // Cambia SOLO el estado del pedido (ej: de "pagado" a "enviado"),
    // usado desde el panel de admin. No toca cliente/total/fecha.
    async putEstadoVenta(body) {
        if (!ESTADOS_VALIDOS.includes(body.estado)) {
            return { result: `Estado inválido. Debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`, status: 400 }
        }
        let sql = `UPDATE ventas SET estado = ? WHERE id = ?`
        let resultado = await conn.query(sql, [body.estado, body.id])
        let response = { result: "Estado del pedido actualizado", status: 202 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.affectedRows === 0) {
            response = { result: "No se encontró esa venta", status: 404 }
        }
        return response
    },

    async deleteVentas(body) {
        let sql = `DELETE FROM ventas WHERE id = ?`
        let resultado = await conn.query(sql, [body.id])
        let response = {result: "Venta eliminada correctamente", status: 202}
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status:400}
        }
        return response
    }

}

module.exports = ventas