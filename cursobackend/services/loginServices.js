const conn = require('../config/conn')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt');
const crypto = require('crypto');

require("dotenv").config();

const secret = process.env.SECRET;

const login = {
    async register(body) {
        try {
            if (!body.email || !body.password || !body.name) {
                return { error: 'Faltan datos obligatorios (nombre, email, password)', status: 400 };
            }

            // El rol NUNCA se toma del body: quien se registra a través de
            // este endpoint público siempre es cliente (rol 2). Si se
            // permitiera mandar rol=1 desde el frontend, cualquiera podría
            // autoasignarse admin llamando directo a la API.
            const rol = 2;

            let sqlExistente = "SELECT id FROM Users WHERE email = ?";
            let existente = await conn.query(sqlExistente, [body.email]);
            if (existente.length > 0) {
                return { error: 'Ya existe una cuenta con ese email', status: 409 };
            }

            const hashedPassword = await bcrypt.hash(body.password, 10);
            let clienteId = null;
            if (Number(rol) !== 1) {
                let sqlCliente = "INSERT INTO clientes (nombre, email, direccion, telefono, activo) VALUES (?, ?, ?, ?, ?)";
                let clienteResult = await conn.query(sqlCliente, [body.name, body.email, '', '', 1]);
                clienteId = clienteResult.insertId;
            }
            let sql = "INSERT INTO Users (password_hash, email, name, rol, cliente_id) VALUES (?, ?, ?, ?, ?)";
            let result = await conn.query(sql, [hashedPassword, body.email, body.name, rol, clienteId]);

            return { result: { userId: result.insertId, cliente_id: clienteId }, status: 200 };
        } catch (error) {
            return { error: 'Error en el registro: ' + error.message, status: 400 };
        }
    },

    async login(body) {
        try {
            let sql = "SELECT * FROM Users WHERE email = ?";
            let result = await conn.query(sql, [body.email]);
            const user = result[0];

            if (!user || !(await bcrypt.compare(body.password, user.password_hash))) {
                return { error: 'Usuario o contrasena incorrectos', status: 401 };
            }
            // OJO: este "exp" está en milisegundos (Date.now()), no en
            // segundos como el estándar JWT — así lo espera verificarToken.js
            // en este proyecto, así que lo mantenemos consistente. Antes
            // duraba solo 10 minutos (600 * 1000), lo que hacía que la
            // sesión de admin se cortara a mitad de uso; ahora dura 4 horas.
            const token = jwt.sign({ id: user.id, exp: Date.now() + 4 * 60 * 60 * 1000, rol: user.rol, cliente_id: user.cliente_id }, secret);
            return { result: { token }, status: 200 };
        } catch (error) {
            return { error: 'Error en el inicio de sesion: ' + error.message, status: 400 };
        }
    },

    // Genera un token de recuperación y le manda al usuario un link por
    // correo para que elija una contraseña nueva. Responde SIEMPRE el mismo
    // mensaje genérico, exista o no ese email, para no dejarle saber a
    // alguien de afuera qué emails están registrados en el sistema.
    async solicitarRecuperacion(body) {
        const mensajeGenerico = { result: { mensaje: "Si ese email está registrado, te enviamos instrucciones para recuperar tu contraseña" }, status: 200 };

        try {
            if (!body.email) {
                return { error: 'Falta el email', status: 400 };
            }

            let sql = "SELECT id FROM Users WHERE email = ?";
            let resultado = await conn.query(sql, [body.email]);
            const usuario = resultado[0];

            if (usuario) {
                const token = crypto.randomBytes(32).toString('hex');
                const expira = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

                let sqlGuardar = "UPDATE Users SET reset_token = ?, reset_token_expira = ? WHERE id = ?";
                await conn.query(sqlGuardar, [token, expira, usuario.id]);

                const emailServices = require("./emailServices");
                const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
                const link = `${frontendUrl}/restablecer-password?token=${token}`;
                await emailServices.enviarCorreoRecuperacion(body.email, link);
            }

            return mensajeGenerico;
        } catch (error) {
            console.log('Error al solicitar recuperación:', error.message);
            // Devolvemos el mismo mensaje genérico igual, para no filtrar
            // información. El error queda solo en el log del servidor.
            return mensajeGenerico;
        }
    },

    // Valida el token del link de recuperación y, si es válido y no
    // expiró, actualiza la contraseña.
    async restablecerPassword(body) {
        try {
            if (!body.token || !body.password) {
                return { error: 'Faltan datos', status: 400 };
            }
            if (body.password.length < 6) {
                return { error: 'La contraseña debe tener al menos 6 caracteres', status: 400 };
            }

            let sql = "SELECT id, reset_token_expira FROM Users WHERE reset_token = ?";
            let resultado = await conn.query(sql, [body.token]);
            const usuario = resultado[0];

            if (!usuario) {
                return { error: 'El link de recuperación no es válido', status: 400 };
            }
            if (new Date(usuario.reset_token_expira) < new Date()) {
                return { error: 'El link de recuperación expiró, pedí uno nuevo', status: 400 };
            }

            const hashedPassword = await bcrypt.hash(body.password, 10);
            let sqlActualizar = "UPDATE Users SET password_hash = ?, reset_token = NULL, reset_token_expira = NULL WHERE id = ?";
            await conn.query(sqlActualizar, [hashedPassword, usuario.id]);

            return { result: { mensaje: "Contraseña actualizada correctamente" }, status: 200 };
        } catch (error) {
            return { error: 'Error al restablecer la contraseña: ' + error.message, status: 400 };
        }
    }
};

module.exports = login;