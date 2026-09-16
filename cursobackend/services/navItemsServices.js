const conn = require('../config/conn.js')

const navItems = {

    // Público: solo los items activos, en el orden definido, para pintar el navbar
    async getNavItems() {
        let sql = 'SELECT id, nombre, url, orden FROM nav_items WHERE activo = 1 ORDER BY orden ASC, id ASC'
        let resultado = await conn.query(sql)
        let response = { result: [], status: 200 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    // Admin: todos los items, incluidos los inactivos, para poder administrarlos
    async getNavItemsAdmin() {
        let sql = 'SELECT * FROM nav_items ORDER BY orden ASC, id ASC'
        let resultado = await conn.query(sql)
        let response = { result: "No hay items cargados", status: 204 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.length > 0) {
            response = { result: resultado, status: 200 }
        }
        return response
    },

    async postNavItem(body) {
        if (!body.nombre || !body.url) {
            return { result: "Faltan datos del item (nombre, url)", status: 400 }
        }

        let sql = `INSERT INTO nav_items (nombre, url, orden, activo) VALUES (?, ?, ?, ?)`
        let resultado = await conn.query(sql, [
            body.nombre,
            body.url,
            body.orden || 0,
            body.activo === false ? 0 : 1,
        ])
        let response = { result: "Item creado correctamente", status: 201 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        }
        return response
    },

    async putNavItem(body) {
        if (!body.id) {
            return { result: "Falta el id del item", status: 400 }
        }

        let sql = `UPDATE nav_items SET nombre = ?, url = ?, orden = ?, activo = ? WHERE id = ?`
        let resultado = await conn.query(sql, [
            body.nombre, body.url, body.orden || 0, body.activo === false ? 0 : 1, body.id,
        ])
        let response = { result: "Item modificado correctamente", status: 202 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        } else if (resultado.affectedRows === 0) {
            response = { result: "No se encontró ese item", status: 404 }
        }
        return response
    },

    async deleteNavItem(body) {
        let sql = `DELETE FROM nav_items WHERE id = ?`
        let resultado = await conn.query(sql, [body.id])
        let response = { result: "Item eliminado correctamente", status: 202 }
        if (resultado.code) {
            response = { result: "Error en la consulta SQL", status: 400 }
        }
        return response
    },

}

module.exports = navItems