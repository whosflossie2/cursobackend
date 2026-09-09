const conn = require('../config/conn.js')

// Este service trabaja con DOS tablas:
//  - imagenes (id, url)                          -> guarda el archivo en sí
//  - productos_imagenes (id, productos_id, imagenes_id) -> vincula cada
//    producto con sus imágenes (tabla puente / muchos a muchos)

const productosImagenes = {

    async getImagenesByProducto(productoId) {
        let sql = `SELECT imagenes.id, imagenes.url
                   FROM imagenes
                   INNER JOIN productos_imagenes ON productos_imagenes.imagenes_id = imagenes.id
                   WHERE productos_imagenes.productos_id = ?`
        try {
            let resultado = await conn.query(sql, [productoId])
            return { result: resultado, status: 200 }
        } catch (error) {
            console.log(error)
            return { result: "Error en la consulta SQL: " + error.message, status: 400 }
        }
    },

    // files viene de multer (req.files): un array de objetos con .filename
    // Por cada archivo: 1) se crea la fila en "imagenes" con su url,
    // 2) se crea el vínculo en "productos_imagenes" con el producto.
    async postImagenes(productoId, files) {
        try {
            for (const file of files) {
                const url = `/uploads/productos/${file.filename}`
                const insertImagen = await conn.query('INSERT INTO imagenes (url) VALUES (?)', [url])
                const imagenId = insertImagen.insertId
                await conn.query(
                    'INSERT INTO productos_imagenes (productos_id, imagenes_id) VALUES (?, ?)',
                    [productoId, imagenId]
                )
            }
            return { result: "Imágenes subidas correctamente", status: 201 }
        } catch (error) {
            console.log(error)
            return { result: "Error en la consulta SQL: " + error.message, status: 400 }
        }
    },

    // Borra el vínculo y la imagen en sí (asumiendo que cada imagen
    // pertenece a un solo producto, que es el caso de uso normal acá).
    async deleteImagen(imagenId) {
        try {
            await conn.query('DELETE FROM productos_imagenes WHERE imagenes_id = ?', [imagenId])
            await conn.query('DELETE FROM imagenes WHERE id = ?', [imagenId])
            return { result: "Imagen eliminada correctamente", status: 202 }
        } catch (error) {
            console.log(error)
            return { result: "Error en la consulta SQL: " + error.message, status: 400 }
        }
    }

}

module.exports = productosImagenes