const conn = require('../config/conn.js')

// mysql2 no acepta "undefined" como parámetro de una consulta (tira
// "Bind parameters must not contain undefined"). Como el formulario del
// admin no siempre manda todas las columnas de la tabla, convertimos lo
// que falte (undefined o string vacío) a null explícito.
function n(valor) {
    return (valor === undefined || valor === '') ? null : valor
}

// Le agrega a cada producto su array "imagenes" (id, url), usando las
// tablas reales: productos_imagenes (productos_id, imagenes_id) como
// puente hacia imagenes (id, url). Si algo falla (ej. las tablas todavía
// no existen), no rompe el listado de productos: devuelve imagenes: [].
async function adjuntarImagenes(productos) {
    const lista = Array.isArray(productos) ? productos : [productos]
    if (lista.length === 0) return productos
    try {
        const ids = lista.map((p) => p.id)
        const imagenes = await conn.query(
            `SELECT productos_imagenes.productos_id AS producto_id, imagenes.id, imagenes.url
             FROM productos_imagenes
             INNER JOIN imagenes ON imagenes.id = productos_imagenes.imagenes_id
             WHERE productos_imagenes.productos_id IN (?)`,
            [ids]
        )
        lista.forEach((p) => {
            p.imagenes = imagenes
                .filter((img) => img.producto_id === p.id)
                .map((img) => ({ id: img.id, url: img.url }))
        })
    } catch (error) {
        console.log('No se pudieron cargar las imágenes de productos:', error.message)
        lista.forEach((p) => { p.imagenes = p.imagenes ?? [] })
    }
    return productos
}

// Columnas propias de "cafes" (sin producto_id, categoria_id ni pais_id,
// que ya viajan como columnas de "productos").
const COLUMNAS_CAFE = [
    'origen', 'tipo', 'proceso', 'variedad', 'altura', 'tueste', 'perfil_sabor',
    'intensidad', 'dulzor', 'acidez', 'cuerpo', 'peso', 'formato',
    'preparacion_recomendada', 'ratio_recomendado', 'temperatura_recomendada', 'historia'
]

// SELECT que arma el objeto "plano" de siempre: todas las columnas de
// productos + (si es un café) las columnas de cafes pisando encima.
// Así el frontend sigue recibiendo exactamente los mismos nombres de
// campo que antes (producto.origen, producto.tueste, etc.), aunque ahora
// vengan de dos tablas distintas.
const SELECT_PRODUCTOS = `
    SELECT p.*,
        c.origen, c.tipo, c.proceso, c.variedad, c.altura, c.tueste,
        c.perfil_sabor, c.intensidad, c.dulzor, c.acidez, c.cuerpo, c.peso,
        c.formato, c.preparacion_recomendada, c.ratio_recomendado,
        c.temperatura_recomendada, c.historia
    FROM productos p
    LEFT JOIN cafes c ON c.producto_id = p.id
`

const productos = {

    async getProductos () {
        let sql = SELECT_PRODUCTOS
        try {
            let resultado = await conn.query(sql)
            if (resultado.length > 0) {
                resultado = await adjuntarImagenes(resultado)
                return { result: resultado, status: 200 }
            }
            return { result: "No se encontraron registros", status: 204 }
        } catch (error) {
            console.log(error)
            return { result: "Error en la consulta SQL: " + error.message, status: 400 }
        }
    },

    async getProductosById(id) {
        let sql = `${SELECT_PRODUCTOS} WHERE p.id = ?`
        try {
            let resultado = await conn.query(sql, [id])
            if (resultado.length > 0) {
                resultado = await adjuntarImagenes(resultado)
                return { result: resultado, status: 200 }
            }
            return { result: "No se encontraron registros", status: 204 }
        } catch (error) {
            console.log(error)
            return { result: "Error en la consulta SQL: " + error.message, status: 400 }
        }
    },

    // Crea el producto en DOS pasos dentro de UNA transacción:
    // 1) la fila "genérica" en productos (nombre, precio, stock, etc.)
    // 2) si es un café, la fila de detalle en cafes, apuntando con
    //    producto_id al id que acabamos de crear.
    // Si el segundo paso falla, se deshace también el primero (no queda
    // un producto sin ficha de café).
    async postProductos(body) {
        try {
            const productoId = await conn.transaction(async (query) => {
                const resultado = await query(
                    `INSERT INTO productos (nombre, precio, stock, stock_minimo, categoria_id, pais_id, imagen)
                     VALUES (?,?,?,?,?,?,?)`,
                    [n(body.nombre), n(body.precio), n(body.stock), body.stock_minimo === undefined || body.stock_minimo === '' ? 5 : n(body.stock_minimo), n(body.categoria_id), n(body.pais_id), n(body.imagen)]
                )
                const nuevoId = resultado.insertId

                // Por ahora todo lo que se crea desde /productos es café.
                // Cuando sumes el formulario de cafeteras, mandale un
                // body.tipo_producto === 'cafetera' y agregá el INSERT
                // correspondiente a la tabla "cafeteras" acá.
                await query(
                    `INSERT INTO cafes (producto_id, categoria_id, pais_id, origen, tipo, proceso, variedad, altura, tueste, perfil_sabor, intensidad, dulzor, acidez, cuerpo, peso, formato, preparacion_recomendada, ratio_recomendado, temperatura_recomendada, historia)
                     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
                    [
                        nuevoId, n(body.categoria_id), n(body.pais_id), n(body.origen), n(body.tipo), n(body.proceso),
                        n(body.variedad), n(body.altura), n(body.tueste), n(body.perfil_sabor), n(body.intensidad),
                        n(body.dulzor), n(body.acidez), n(body.cuerpo), n(body.peso), n(body.formato),
                        n(body.preparacion_recomendada), n(body.ratio_recomendado), n(body.temperatura_recomendada), n(body.historia)
                    ]
                )

                return nuevoId
            })

            return { result: "Producto agregado correctamente", status: 201, insertId: productoId }
        } catch (error) {
            console.log(error)
            return { result: "Error en la consulta SQL: " + error.message, status: 400 }
        }
    },

    // Igual que el alta: actualiza productos y, si tiene ficha de café,
    // actualiza también cafes. Usa UPDATE ... WHERE producto_id = ? y,
    // por las dudas la fila de cafes no exista todavía (productos viejos
    // migrados a mano, etc.), si no actualizó ninguna fila la inserta.
    async putProductos(body) {
        try {
            await conn.transaction(async (query) => {
                await query(
                    `UPDATE productos SET nombre = ?, precio = ?, stock = ?, stock_minimo = ?, categoria_id = ?, pais_id = ?, imagen = ? WHERE id = ?`,
                    [n(body.nombre), n(body.precio), n(body.stock), body.stock_minimo === undefined || body.stock_minimo === '' ? 5 : n(body.stock_minimo), n(body.categoria_id), n(body.pais_id), n(body.imagen), body.id]
                )

                const resultadoCafe = await query(
                    `UPDATE cafes SET categoria_id = ?, pais_id = ?, origen = ?, tipo = ?, proceso = ?, variedad = ?, altura = ?, tueste = ?, perfil_sabor = ?, intensidad = ?, dulzor = ?, acidez = ?, cuerpo = ?, peso = ?, formato = ?, preparacion_recomendada = ?, ratio_recomendado = ?, temperatura_recomendada = ?, historia = ? WHERE producto_id = ?`,
                    [
                        n(body.categoria_id), n(body.pais_id), n(body.origen), n(body.tipo), n(body.proceso),
                        n(body.variedad), n(body.altura), n(body.tueste), n(body.perfil_sabor), n(body.intensidad),
                        n(body.dulzor), n(body.acidez), n(body.cuerpo), n(body.peso), n(body.formato),
                        n(body.preparacion_recomendada), n(body.ratio_recomendado), n(body.temperatura_recomendada), n(body.historia),
                        body.id
                    ]
                )

                if (resultadoCafe.affectedRows === 0) {
                    await query(
                        `INSERT INTO cafes (producto_id, categoria_id, pais_id, origen, tipo, proceso, variedad, altura, tueste, perfil_sabor, intensidad, dulzor, acidez, cuerpo, peso, formato, preparacion_recomendada, ratio_recomendado, temperatura_recomendada, historia)
                         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
                        [
                            body.id, n(body.categoria_id), n(body.pais_id), n(body.origen), n(body.tipo), n(body.proceso),
                            n(body.variedad), n(body.altura), n(body.tueste), n(body.perfil_sabor), n(body.intensidad),
                            n(body.dulzor), n(body.acidez), n(body.cuerpo), n(body.peso), n(body.formato),
                            n(body.preparacion_recomendada), n(body.ratio_recomendado), n(body.temperatura_recomendada), n(body.historia)
                        ]
                    )
                }
            })

            // Si desde el panel dejaron el stock en 0 (o menos), avisamos
            // por mail. Va después de que el UPDATE ya se guardó, y si el
            // envío falla no afecta la respuesta de "modificado".
            if (Number(body.stock) <= 0) {
                try {
                    const emailServices = require("../services/emailServices")
                    await emailServices.enviarCorreoSinStock({ id: body.id, nombre: body.nombre })
                } catch (error) {
                    console.log("No se pudo enviar el aviso de producto sin stock:", error.message)
                }
            } else {
                // Si el stock quedó por debajo (o igual) del mínimo, pero
                // sin llegar a 0, avisamos "stock bajo" — salvo que ya se
                // lo hayamos avisado antes y siga bajo (no repetimos en
                // cada edición). Si el admin subió el stock manualmente
                // por encima del mínimo, reseteamos el flag para que el
                // próximo aviso vuelva a salir si baja de nuevo.
                const stockMinimo = body.stock_minimo === undefined || body.stock_minimo === '' ? 5 : Number(body.stock_minimo)
                try {
                    if (Number(body.stock) <= stockMinimo) {
                        const filas = await conn.query('SELECT alerta_stock_bajo_enviada FROM productos WHERE id = ?', [body.id])
                        const yaAvisado = filas[0]?.alerta_stock_bajo_enviada
                        if (!yaAvisado) {
                            await conn.query('UPDATE productos SET alerta_stock_bajo_enviada = 1 WHERE id = ?', [body.id])
                            const emailServices = require("../services/emailServices")
                            await emailServices.enviarCorreoStockBajo({
                                id: body.id, nombre: body.nombre, stock: body.stock, stock_minimo: stockMinimo,
                            })
                        }
                    } else {
                        await conn.query('UPDATE productos SET alerta_stock_bajo_enviada = 0 WHERE id = ?', [body.id])
                    }
                } catch (error) {
                    console.log("No se pudo procesar el aviso de stock bajo:", error.message)
                }
            }

            return { result: "Producto modificado correctamente", status: 202 }
        } catch (error) {
            console.log(error)
            return { result: "Error en la consulta SQL: " + error.message, status: 400 }
        }
    },

    // Si la FK cafes.producto_id tiene ON DELETE CASCADE, borrar de
    // productos ya borra sola la fila de cafes. Igual la borramos acá a
    // mano primero, para que funcione aunque todavía no hayas puesto esa
    // regla en la base de datos.
    async deleteProductos(body) {
        try {
            await conn.transaction(async (query) => {
                await query(`DELETE FROM cafes WHERE producto_id = ?`, [body.id])
                await query(`DELETE FROM productos WHERE id = ?`, [body.id])
            })
            return { result: "Producto eliminado correctamente", status: 202 }
        } catch (error) {
            console.log(error)
            return { result: "Error en la consulta SQL: " + error.message, status: 400 }
        }
    }

}

module.exports = productos