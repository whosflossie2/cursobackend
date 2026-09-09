// Servicio de envío de correos, usando Gmail a través de Nodemailer.
// Requiere en el .env:
//   EMAIL_USER       -> tu correo de Gmail (el que envía)
//   EMAIL_PASSWORD   -> una "contraseña de aplicación" de Gmail (NO tu
//                       contraseña normal). Se genera en:
//                       https://myaccount.google.com/apppasswords
//                       (necesita verificación en 2 pasos activada)
//   ADMIN_EMAIL      -> (opcional) a qué correo te avisamos cuando alguien
//                       se suscribe al newsletter. Si no está, se usa
//                       EMAIL_USER.

const nodemailer = require('nodemailer')
require('dotenv').config()

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
})

function formatoPrecio(valor) {
    const numero = Number(valor) || 0
    return numero.toLocaleString('es-UY', { style: 'currency', currency: 'UYU' })
}

const emails = {

    // Le manda al cliente el detalle de su compra.
    async enviarCorreoCompra(destinatario, venta) {
        if (!destinatario) {
            console.log('No se envió correo de compra: el cliente no tiene email cargado')
            return
        }

        const productos = Array.isArray(venta.productos) ? venta.productos : []
        const filas = productos.map((p) => `
            <tr>
                <td style="padding:6px 10px;border:1px solid #ddd;">${p.nombre || 'Producto #' + p.producto_id}</td>
                <td style="padding:6px 10px;border:1px solid #ddd;text-align:center;">${p.cantidad}</td>
                <td style="padding:6px 10px;border:1px solid #ddd;text-align:right;">${formatoPrecio(p.precio)}</td>
            </tr>
        `).join('')

        const html = `
            <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;">
                <h2 style="margin-bottom:0;">¡Gracias por tu compra!</h2>
                <p style="color:#555;">Te confirmamos que registramos tu pedido correctamente.</p>
                <table style="border-collapse:collapse;width:100%;margin-top:16px;">
                    <thead>
                        <tr style="background:#f4f4f4;">
                            <th style="padding:6px 10px;border:1px solid #ddd;text-align:left;">Producto</th>
                            <th style="padding:6px 10px;border:1px solid #ddd;">Cant.</th>
                            <th style="padding:6px 10px;border:1px solid #ddd;text-align:right;">Precio</th>
                        </tr>
                    </thead>
                    <tbody>${filas}</tbody>
                </table>
                <p style="text-align:right;font-size:18px;margin-top:16px;">
                    Subtotal: ${formatoPrecio(venta.subtotal ?? venta.total)}<br>
                    Envío: ${venta.costo_envio ? formatoPrecio(venta.costo_envio) : 'Gratis'}<br>
                    <b>Total: ${formatoPrecio(venta.total)}</b>
                </p>
                <p style="color:#888;font-size:12px;margin-top:24px;">
                    Te vamos a contactar para coordinar la entrega.
                </p>
            </div>
        `

        try {
            await transporter.sendMail({
                from: `"TERRA" <${process.env.EMAIL_USER}>`,
                to: destinatario,
                subject: 'Confirmación de tu compra - TERRA',
                html,
            })
            console.log('Correo de compra enviado a', destinatario)
        } catch (error) {
            // No queremos que la venta falle si el correo no se pudo mandar.
            console.log('No se pudo enviar el correo de compra:', error.message)
        }
    },

    // Le avisa al admin que alguien nuevo se sumó al newsletter.
    async enviarCorreoNuevoSuscriptor(emailSuscriptor) {
        const destinoAdmin = process.env.ADMIN_EMAIL || process.env.EMAIL_USER
        try {
            await transporter.sendMail({
                from: `"TERRA" <${process.env.EMAIL_USER}>`,
                to: destinoAdmin,
                subject: 'Nuevo suscriptor al club - TERRA',
                html: `<p>Se sumó un nuevo email al club de novedades:</p><p><b>${emailSuscriptor}</b></p>`,
            })
            console.log('Aviso de nuevo suscriptor enviado')
        } catch (error) {
            console.log('No se pudo enviar el aviso de nuevo suscriptor:', error.message)
        }
    },

    // Le manda al usuario el link para restablecer su contraseña.
    async enviarCorreoRecuperacion(destinatario, link) {
        try {
            await transporter.sendMail({
                from: `"TERRA" <${process.env.EMAIL_USER}>`,
                to: destinatario,
                subject: 'Recuperá tu contraseña - TERRA',
                html: `
                    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;">
                        <h2>Recuperá tu contraseña</h2>
                        <p style="color:#555;">Recibimos una solicitud para restablecer tu contraseña. Si fuiste vos, hacé clic acá (el link vence en 1 hora):</p>
                        <p style="text-align:center;margin:24px 0;">
                            <a href="${link}" style="background:#111;color:#fff;padding:12px 24px;text-decoration:none;border-radius:4px;display:inline-block;">Restablecer contraseña</a>
                        </p>
                        <p style="color:#888;font-size:12px;">Si no pediste esto, podés ignorar este correo tranquilamente: tu contraseña actual sigue siendo válida.</p>
                    </div>
                `,
            })
            console.log('Correo de recuperación enviado a', destinatario)
        } catch (error) {
            console.log('No se pudo enviar el correo de recuperación:', error.message)
        }
    },

}

module.exports = emails