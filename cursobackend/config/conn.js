// Requerimos mysql2
const mysql = require('mysql2');
require('dotenv').config();

// Creamos el pool de conexiones
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    database: process.env.DB_DATABASE,
    multipleStatements: false,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Verificamos conexión
pool.getConnection((err, connection) => {

    if (err) {
        console.error('Error al conectar a Data Base ::', err.message);
        return;
    }

    console.log('Conectado a Data Base con Id. ::', connection.threadId);

    connection.release();
});

// Función query usando Promises
const query = (sql, params = []) => {

    return new Promise((resolve, reject) => {

        pool.query(sql, params, (error, results) => {

            if (error) {
                reject(error);
            } else {
                resolve(results);
            }
        });
    });
};

// Ejecuta varias queries como una sola transacción: si alguna falla (o el
// callback tira un error a propósito, ej: "no hay stock"), se deshace TODO
// lo anterior (rollback). Si todo sale bien, se confirma (commit).
//
// Uso:
//   const resultado = await conn.transaction(async (query) => {
//       await query('UPDATE productos SET stock = stock - ? WHERE id = ?', [1, 5])
//       if (algoEstaMal) throw new Error('mensaje explicando qué pasó')
//       return 'lo que quieras devolver'
//   })
const transaction = (callback) => {
    return new Promise((resolve, reject) => {
        pool.getConnection((err, connection) => {
            if (err) return reject(err);

            connection.beginTransaction((err) => {
                if (err) {
                    connection.release();
                    return reject(err);
                }

                // Igual que la función "query" de arriba, pero corriendo
                // sobre ESTA conexión en particular (no sobre el pool),
                // que es lo que hace que participe de la transacción.
                const query = (sql, params = []) => {
                    return new Promise((res, rej) => {
                        connection.query(sql, params, (error, results) => {
                            if (error) rej(error);
                            else res(results);
                        });
                    });
                };

                callback(query)
                    .then((resultado) => {
                        connection.commit((err) => {
                            connection.release();
                            if (err) return reject(err);
                            resolve(resultado);
                        });
                    })
                    .catch((error) => {
                        connection.rollback(() => {
                            connection.release();
                            reject(error);
                        });
                    });
            });
        });
    });
};

// Exportamos
module.exports = {
    query,
    transaction
};