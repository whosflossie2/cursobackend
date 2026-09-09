const conn = require('../config/conn.js')

// ANTES: esta variable se llamaba "productos" (copiado y pegado de
// productosServices.js) y además había un require circular de
// categoriasControllers.js que no se usaba para nada. Lo saqué.

const categorias = {

    async getCategorias () {
        let sql = 'SELECT * FROM categorias'
        let resultado = await conn.query(sql)
        let response = {result: "No se encontraron registros", status: 204}
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status: 400}
        }else if (resultado.length > 0) {
            response = {result: resultado, status: 200}
        }
        return response
    },

    // ANTES: se llamaba "getCategoriasById" pero el controller llama a
    // "getCategoriaById" (singular) -> nunca se ejecutaba, tiraba error.
    async getCategoriaById(id) {
        let sql = `SELECT * FROM categorias WHERE id = ?`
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

    // ANTES: se llamaba "postCategorias" (el controller llama "postCategoria")
    // y el SQL insertaba columnas de productos (precio, stock, categoria_id,
    // pais_id) que no existen en la tabla categorias. Lo dejé solo con "nombre".
    async postCategoria(body) {
        let sql = `INSERT INTO categorias (nombre) VALUES (?)`
        let resultado = await conn.query(sql, [body.nombre])
        let response = {result: "Categoría agregada correctamente", status:201}
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status:400}
        }
        return response
    },

    // ANTES: se llamaba "putCategorias" (el controller llama "putCategoria")
    // con el mismo problema de columnas inexistentes.
    async putCategoria(body) {
        let sql = `UPDATE categorias SET nombre = ? WHERE id = ?`
        let resultado = await conn.query(sql, [body.nombre, body.id])
        let response = {result: "Categoría modificada correctamente", status:202}
        if(resultado.code) {
            response = {result:"Error consulta SQL", status:400}
        }
        return response
    },

    // ANTES: se llamaba "deleteCategorias" (el controller llama "deleteCategoria")
    async deleteCategoria(body) {
        let sql = `DELETE FROM categorias WHERE id = ?`
        let resultado = await conn.query(sql, [body.id])
        let response = {result: "Categoría eliminada correctamente", status: 202}
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status:400}
        }
        return response
    }

}
module.exports = categorias