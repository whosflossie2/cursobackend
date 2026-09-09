// Middleware de subida de archivos usando multer.
// Guarda las imágenes en disco, dentro de /uploads/productos, y les pone
// un nombre único para que no se pisen entre sí.
//
// OJO: para que esto funcione hay que instalar la dependencia:
//   npm install multer

const multer = require('multer')
const path = require('path')
const fs = require('fs')

const uploadDir = path.join(__dirname, '..', 'uploads', 'productos')
fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir)
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname)
        const nombreUnico = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`
        cb(null, nombreUnico)
    }
})

function filtroImagenes(req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true)
    } else {
        cb(new Error('Solo se permiten archivos de imagen'))
    }
}

const upload = multer({
    storage,
    fileFilter: filtroImagenes,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB por imagen
})

module.exports = upload