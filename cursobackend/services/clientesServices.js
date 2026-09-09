//requerimos el módulo para conectarse a la base de datos
//requerimos el archivo donde tenemos configurada la conexion
const conn = require('../config/conn.js')


const clientes = {

    //dentro de ella ponemos una funcion asincrona, porque no sabemos cuanto demora la base en responder
    async getClientes () {

        //Guardamos en una variable la consulta que queremos generar
        let sql = 'SELECT * FROM clientes'
        //Con el archivo de conexion a la base, enviamos la consulta a la misma
        //Ponemos un await porque desconocemos la demora de la misma
        let resultado = await conn.query(sql)
        let response = {result: "No se encontraron registros",status: 204}
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status: 400}
        }else if (resultado.length > 0) {
            response = {result: resultado, status: 200}
        }
        return response
    },

     async getClienteById(id) {

        //Guardamos en una variable la consulta que queremos generar
       let sql = `SELECT * FROM clientes WHERE id = ?`
        //Con el archivo de conexion a la base, enviamos la consulta a la misma
        //Ponemos un await porque desconocemos la demora de la misma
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

    async postClientes(body) {
console.log("Entre")
        //Guardamos en una variable la consulta que queremos generar
       let sql = `INSERT INTO clientes (nombre,email,direccion,telefono,activo) VALUES (?,?,?,?,?)`
       console.log(sql)
        //Con el archivo de conexion a la base, enviamos la consulta a la misma
        //Ponemos un await porque desconocemos la demora de la misma
        let resultado = await conn.query(sql,[body.nombre, body.email, body.direccion, body.telefono, 1 ])
        let response = {result: "Categoria agregada correctamente", status:201}
        console.log(resultado)
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status:400}
         }
        return response
    },

    async putCliente(body) {

        //Guardamos en una variable la consulta que queremos generar
       let sql = `UPDATE clientes SET nombre = ?, email = ?,direccion = ?, telefono = ? WHERE id = ?`
        //Con el archivo de conexion a la base, enviamos la consulta a la misma
        //Ponemos un await porque desconocemos la demora de la misma
        let resultado = await conn.query(sql, [body.nombre, body.email, body.direccion, body.telefono, body.id])
        let response = {result: "Cliente modificado correctamente", status:202}
        if(resultado.code) {
            response = {result:"Error consulta SQL", status:400}
         }
        return response
    },

    async deleteCliente(body) {

        //Guardamos en una variable la consulta que queremos generar
       let sql = `UPDATE clientes SET activo = 0 WHERE id = ?`
        //Con el archivo de conexion a la base, enviamos la consulta a la misma
        //Ponemos un await porque desconocemos la demora de la misma
        let resultado = await conn.query(sql, [body.id])
        let response = {result: "Cliente desactivado correctamente", status: 202}
        if(resultado.code) {
            response = {result: "Error en la consulta SQL", status:400}
         }
        return response
    }

}
//Exportamos el módulo
module.exports = clientes