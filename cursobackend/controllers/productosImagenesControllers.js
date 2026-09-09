const upload = require("./../middleware/upload")
const verificarToken = require("./../middleware/verificarToken")

module.exports = function (app) {

    // Listar las imágenes de un producto puntual
    app.get("/productos/:id/imagenes", async function (req, res) {
        const services = require("./../services/productosImagenesServices")
        const response = await services.getImagenesByProducto(req.params.id)
        res.status(response.status).send(response.result)
    })

    // Subir una o varias imágenes para un producto.
    // Se manda como form-data (multipart), con el campo "imagenes" repetido
    // (hasta 6 archivos por request). Requiere estar logueado como admin.
    app.post(
        "/productos/:id/imagenes",
        verificarToken.verificar,
        verificarToken.admin,
        upload.array("imagenes", 6),
        async function (req, res) {
            if (!req.files || req.files.length === 0) {
                return res.status(400).send("No se recibió ninguna imagen")
            }
            const services = require("./../services/productosImagenesServices")
            const response = await services.postImagenes(req.params.id, req.files)
            res.status(response.status).send(response.result)
        }
    )

    // Borrar una imagen puntual (body: { id })
    app.delete(
        "/productosImagenes",
        verificarToken.verificar,
        verificarToken.admin,
        async function (req, res) {
            const services = require("./../services/productosImagenesServices")
            const response = await services.deleteImagen(req.body.id)
            res.status(response.status).send(response.result)
        }
    )

}