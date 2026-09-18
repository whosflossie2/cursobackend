// Utilidades para convertir un arreglo de filas (lo que devuelve una
// consulta SQL) en un archivo descargable: Excel (.xlsx), CSV o PDF.
//
// Las dos funciones reciben lo mismo:
//   columnas: [{ key, label, tipo?: 'texto'|'numero'|'dinero'|'fecha', ancho? }]
//   filas:    [{ ... }]  ->  objetos con esas mismas keys
//
// Así el service arma los datos una sola vez y el controller decide si
// los manda como JSON, CSV o PDF.

const PDFDocument = require('pdfkit')
const ExcelJS = require('exceljs')

// ---------- helpers de formato ----------

function formatearFecha(valor) {
    if (!valor) return ''
    const fecha = new Date(valor)
    if (isNaN(fecha)) return String(valor)
    const dia = String(fecha.getDate()).padStart(2, '0')
    const mes = String(fecha.getMonth() + 1).padStart(2, '0')
    return `${dia}/${mes}/${fecha.getFullYear()}`
}

function formatearValor(valor, tipo) {
    if (valor === null || valor === undefined) return ''
    if (tipo === 'fecha') return formatearFecha(valor)
    if (tipo === 'dinero' || tipo === 'numero') {
        const numero = Number(valor)
        if (isNaN(numero)) return String(valor)
        // Formato uruguayo: 1.234,50 — el CSV se abre bien en Excel en español.
        return numero.toLocaleString('es-UY', {
            minimumFractionDigits: tipo === 'dinero' ? 2 : 0,
            maximumFractionDigits: 2,
        })
    }
    return String(valor)
}

// ---------- CSV (Excel) ----------

// Usamos punto y coma como separador (es lo que espera el Excel en
// español) y le ponemos el BOM adelante para que los acentos y la "ñ"
// se vean bien al abrirlo.
function generarCSV({ columnas, filas, titulo, subtitulo, totales }) {
    const escapar = (texto) => {
        const limpio = String(texto ?? '')
        // Si tiene ; " o saltos de línea, va entre comillas dobles.
        if (/[";\n]/.test(limpio)) {
            return `"${limpio.replace(/"/g, '""')}"`
        }
        return limpio
    }

    // "sep=;" le avisa a Excel que el separador es punto y coma, sin
    // importar si está configurado en español o en inglés. Sin esta línea,
    // un Excel en inglés mete toda la fila en una sola columna.
    const lineas = ['sep=;']

    if (titulo) lineas.push(escapar(titulo))
    if (subtitulo) lineas.push(escapar(subtitulo))
    if (titulo || subtitulo) lineas.push('')

    lineas.push(columnas.map((c) => escapar(c.label)).join(';'))

    for (const fila of filas) {
        lineas.push(
            columnas.map((c) => escapar(formatearValor(fila[c.key], c.tipo))).join(';')
        )
    }

    if (Array.isArray(totales) && totales.length > 0) {
        lineas.push('')
        for (const total of totales) {
            lineas.push(`${escapar(total.label)};${escapar(total.valor)}`)
        }
    }

    // \ufeff = BOM. Sin esto Excel muestra "CafÃ©" en vez de "Café".
    return Buffer.from('\ufeff' + lineas.join('\r\n'), 'utf8')
}

// ---------- PDF ----------

// Devuelve una Promise con el Buffer del PDF ya armado (así el
// controller puede hacer res.send(buffer) sin complicarse con streams).
// Corta el texto a mano hasta que entre en el ancho disponible y le agrega
// "…" al final. No usamos el "ellipsis: true" de pdfkit para esto porque en
// una tabla angosta terminaba partiendo la palabra en dos líneas en vez de
// truncarla (se veía "Artículo" arriba y "s" solo abajo, pisando la fila
// siguiente).
function truncarTexto(doc, texto, anchoDisponible) {
    let cadena = String(texto ?? '')
    if (doc.widthOfString(cadena) <= anchoDisponible) return cadena
    while (cadena.length > 1 && doc.widthOfString(cadena + '…') > anchoDisponible) {
        cadena = cadena.slice(0, -1)
    }
    return cadena + '…'
}

function generarPDF({ columnas, filas, titulo, subtitulo, totales }) {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 36 })
            const pedazos = []
            doc.on('data', (pedazo) => pedazos.push(pedazo))
            doc.on('end', () => resolve(Buffer.concat(pedazos)))
            doc.on('error', reject)

            const izquierda = doc.page.margins.left
            const anchoUtil = doc.page.width - doc.page.margins.left - doc.page.margins.right

            // Repartimos el ancho según el "ancho" relativo de cada columna
            // (si no se indica, todas valen 1).
            const pesos = columnas.map((c) => c.ancho ?? 1)
            const sumaPesos = pesos.reduce((a, b) => a + b, 0)
            const anchos = pesos.map((peso) => (peso / sumaPesos) * anchoUtil)

            // Encabezado del documento
            doc.fontSize(18).font('Helvetica-Bold').text(titulo || 'Reporte')
            if (subtitulo) {
                doc.moveDown(0.2)
                doc.fontSize(10).font('Helvetica').fillColor('#555555').text(subtitulo)
                doc.fillColor('#000000')
            }
            doc.moveDown(1)

            const alturaFila = 18

            const dibujarEncabezadoTabla = () => {
                const y = doc.y
                doc.rect(izquierda, y - 3, anchoUtil, alturaFila).fill('#f0ede8')
                doc.fillColor('#000000').fontSize(9).font('Helvetica-Bold')
                let x = izquierda
                columnas.forEach((columna, i) => {
                    const alineacion = columna.tipo === 'dinero' || columna.tipo === 'numero' ? 'right' : 'left'
                    const anchoCelda = anchos[i] - 8
                    const texto = truncarTexto(doc, columna.label, anchoCelda)
                    doc.text(texto, x + 4, y + 2, { width: anchoCelda, align: alineacion, lineBreak: false })
                    x += anchos[i]
                })
                doc.y = y + alturaFila
                doc.font('Helvetica')
            }

            dibujarEncabezadoTabla()

            doc.fontSize(9)
            for (const fila of filas) {
                // Si no entra en la página, abrimos una nueva y repetimos
                // el encabezado de la tabla.
                if (doc.y + alturaFila > doc.page.height - doc.page.margins.bottom - 40) {
                    doc.addPage()
                    dibujarEncabezadoTabla()
                    doc.fontSize(9)
                }
                const y = doc.y
                let x = izquierda
                columnas.forEach((columna, i) => {
                    const alineacion = columna.tipo === 'dinero' || columna.tipo === 'numero' ? 'right' : 'left'
                    const anchoCelda = anchos[i] - 8
                    const texto = truncarTexto(doc, formatearValor(fila[columna.key], columna.tipo), anchoCelda)
                    doc.text(texto, x + 4, y + 2, { width: anchoCelda, align: alineacion, lineBreak: false })
                    x += anchos[i]
                })
                doc.moveTo(izquierda, y + alturaFila - 2)
                    .lineTo(izquierda + anchoUtil, y + alturaFila - 2)
                    .strokeColor('#e2ddd6')
                    .lineWidth(0.5)
                    .stroke()
                doc.y = y + alturaFila
            }

            if (filas.length === 0) {
                doc.moveDown(1).fontSize(10).fillColor('#777777')
                    .text('No hay registros en el período seleccionado.')
                doc.fillColor('#000000')
            }

            if (Array.isArray(totales) && totales.length > 0) {
                doc.moveDown(1.5)
                doc.fontSize(11).font('Helvetica-Bold').text('Resumen')
                doc.font('Helvetica').fontSize(10)
                for (const total of totales) {
                    doc.text(`${total.label}: ${total.valor}`)
                }
            }

            doc.moveDown(2)
            doc.fontSize(8).fillColor('#999999')
                .text(`Generado el ${new Date().toLocaleString('es-UY')}`, { align: 'right' })

            doc.end()
        } catch (error) {
            reject(error)
        }
    })
}


// ---------- Excel (.xlsx de verdad) ----------

// El CSV depende del idioma del Excel del que lo abre (separador coma vs
// punto y coma, coma vs punto decimal). Un .xlsx no tiene ese problema:
// los números van como números y las fechas como fechas, y cada Excel los
// muestra con el formato de su propio idioma.
async function generarXLSX({ columnas, filas, titulo, subtitulo, totales, hoja }) {
    const libro = new ExcelJS.Workbook()
    libro.creator = 'Panel admin'
    libro.created = new Date()

    const pagina = libro.addWorksheet((hoja || 'Reporte').substring(0, 31))

    // Título y subtítulo arriba de todo, combinando celdas a lo ancho
    // de la tabla.
    const ultimaColumna = columnas.length
    if (titulo) {
        pagina.mergeCells(1, 1, 1, ultimaColumna)
        const celda = pagina.getCell(1, 1)
        celda.value = titulo
        celda.font = { size: 14, bold: true }
    }
    if (subtitulo) {
        pagina.mergeCells(2, 1, 2, ultimaColumna)
        const celda = pagina.getCell(2, 1)
        celda.value = subtitulo
        celda.font = { size: 10, color: { argb: 'FF666666' } }
    }

    const filaEncabezado = 4

    columnas.forEach((columna, i) => {
        const celda = pagina.getCell(filaEncabezado, i + 1)
        celda.value = columna.label
        celda.font = { bold: true }
        celda.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0EDE8' } }
        celda.border = { bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } } }
        // Ancho aproximado: el "ancho" relativo que ya usa el PDF, pasado
        // a caracteres.
        pagina.getColumn(i + 1).width = Math.max(10, Math.round((columna.ancho ?? 1) * 12))
    })

    filas.forEach((fila, indice) => {
        const numeroFila = filaEncabezado + 1 + indice
        columnas.forEach((columna, i) => {
            const celda = pagina.getCell(numeroFila, i + 1)
            const valor = fila[columna.key]

            if (columna.tipo === 'fecha') {
                const fecha = valor ? new Date(valor) : null
                celda.value = fecha && !isNaN(fecha) ? fecha : ''
                celda.numFmt = 'dd/mm/yyyy'
            } else if (columna.tipo === 'dinero') {
                celda.value = Number(valor ?? 0)
                celda.numFmt = '#,##0.00'
            } else if (columna.tipo === 'numero') {
                celda.value = Number(valor ?? 0)
                celda.numFmt = '#,##0'
            } else {
                celda.value = valor === null || valor === undefined ? '' : String(valor)
            }
        })
    })

    // Filtros en el encabezado, y encabezado fijo al hacer scroll.
    if (filas.length > 0) {
        pagina.autoFilter = {
            from: { row: filaEncabezado, column: 1 },
            to: { row: filaEncabezado + filas.length, column: ultimaColumna },
        }
    }
    pagina.views = [{ state: 'frozen', ySplit: filaEncabezado }]

    if (Array.isArray(totales) && totales.length > 0) {
        let numeroFila = filaEncabezado + filas.length + 2
        const celdaTitulo = pagina.getCell(numeroFila, 1)
        celdaTitulo.value = 'Resumen'
        celdaTitulo.font = { bold: true }
        numeroFila++
        for (const total of totales) {
            pagina.getCell(numeroFila, 1).value = total.label
            pagina.getCell(numeroFila, 2).value = total.valor
            numeroFila++
        }
    }

    const buffer = await libro.xlsx.writeBuffer()
    return Buffer.from(buffer)
}

// ---------- Comprobante interno de venta (recibo, no CFE/DGI) ----------

// Un recibo de UNA venta puntual, con numeración correlativa. Formato
// carta/A4 vertical, mucho más simple que las tablas de arriba: es un
// documento para imprimir o mandar por mail, no un reporte.
function generarComprobantePDF({ comprobante, venta, negocio }) {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ size: 'A4', margin: 50 })
            const pedazos = []
            doc.on('data', (pedazo) => pedazos.push(pedazo))
            doc.on('end', () => resolve(Buffer.concat(pedazos)))
            doc.on('error', reject)

            const anchoUtil = doc.page.width - doc.page.margins.left - doc.page.margins.right
            const numeroFormateado = `${comprobante.serie}-${String(comprobante.numero).padStart(6, '0')}`

            // Encabezado
            doc.fontSize(20).font('Helvetica-Bold').text(negocio?.nombre || 'TERRA')
            doc.fontSize(9).font('Helvetica').fillColor('#666666')
                .text('Comprobante interno de venta — no es un Comprobante Fiscal Electrónico (CFE)')
            doc.fillColor('#000000')
            doc.moveDown(1)

            doc.fontSize(14).font('Helvetica-Bold').text(`Recibo N.º ${numeroFormateado}`)
            doc.fontSize(9).font('Helvetica').fillColor('#666666')
                .text(`Fecha de emisión: ${formatearFecha(comprobante.fecha_emision)}`)
                .text(`Pedido: #${venta.id} — Fecha del pedido: ${formatearFecha(venta.fecha)}`)
            doc.fillColor('#000000')
            doc.moveDown(1)

            // Datos del cliente
            const nombreCliente = [venta.nombre_cliente, venta.apellido_cliente].filter(Boolean).join(' ') || venta.cliente?.nombre || 'Consumidor final'
            doc.fontSize(11).font('Helvetica-Bold').text('Cliente')
            doc.fontSize(10).font('Helvetica').text(nombreCliente)
            if (venta.email_cliente || venta.cliente?.email) doc.text(venta.email_cliente || venta.cliente.email)
            if (venta.departamento) doc.text(`Envío a: ${venta.departamento}${venta.ciudad ? ', ' + venta.ciudad : ''}`)
            doc.moveDown(1)

            // Tabla de productos
            const productos = Array.isArray(venta.productos) ? venta.productos : []
            const columnas = [
                { label: 'Producto', ancho: 2.4 },
                { label: 'Cant.', ancho: 0.6, alinear: 'right' },
                { label: 'Precio unit.', ancho: 1, alinear: 'right' },
                { label: 'Importe', ancho: 1, alinear: 'right' },
            ]
            const sumaPesos = columnas.reduce((a, c) => a + c.ancho, 0)
            const anchos = columnas.map((c) => (c.ancho / sumaPesos) * anchoUtil)
            const izquierda = doc.page.margins.left

            let y = doc.y
            doc.rect(izquierda, y, anchoUtil, 20).fill('#f0ede8')
            doc.fillColor('#000000').font('Helvetica-Bold').fontSize(9)
            let x = izquierda
            columnas.forEach((c, i) => {
                doc.text(c.label, x + 4, y + 6, { width: anchos[i] - 8, align: c.alinear || 'left', lineBreak: false })
                x += anchos[i]
            })
            y += 20
            doc.font('Helvetica').fontSize(9)

            for (const p of productos) {
                const nombre = truncarTexto(doc, p.producto_nombre || p.nombre || `Producto #${p.producto_id}`, anchos[0] - 8)
                x = izquierda
                doc.text(nombre, x + 4, y + 6, { width: anchos[0] - 8, lineBreak: false }); x += anchos[0]
                doc.text(String(p.cantidad), x + 4, y + 6, { width: anchos[1] - 8, align: 'right', lineBreak: false }); x += anchos[1]
                doc.text(formatearValor(p.precio, 'dinero'), x + 4, y + 6, { width: anchos[2] - 8, align: 'right', lineBreak: false }); x += anchos[2]
                doc.text(formatearValor(p.precio * p.cantidad, 'dinero'), x + 4, y + 6, { width: anchos[3] - 8, align: 'right', lineBreak: false })
                doc.moveTo(izquierda, y + 22).lineTo(izquierda + anchoUtil, y + 22).strokeColor('#e2ddd6').lineWidth(0.5).stroke()
                y += 24
            }

            doc.y = y + 10

            // Totales
            const subtotal = (venta.total ?? 0) - (venta.costo_envio ?? 0) + (venta.descuento ?? 0)
            const anchoTotales = 220
            const xTotales = izquierda + anchoUtil - anchoTotales
            const anchoEtiqueta = anchoTotales - 90
            let yTotales = doc.y

            const filaTotal = (etiqueta, valor, negrita) => {
                doc.font(negrita ? 'Helvetica-Bold' : 'Helvetica').fontSize(negrita ? 13 : 10)
                doc.text(etiqueta, xTotales, yTotales, { width: anchoEtiqueta, align: 'left', lineBreak: false })
                doc.text(valor, xTotales + anchoEtiqueta, yTotales, { width: 90, align: 'right', lineBreak: false })
                yTotales += negrita ? 22 : 16
            }

            filaTotal('Subtotal', formatearValor(subtotal, 'dinero'), false)
            if (venta.descuento > 0) {
                filaTotal(
                    `Descuento${venta.cupon_codigo ? ` (${venta.cupon_codigo})` : ''}`,
                    `-${formatearValor(venta.descuento, 'dinero')}`,
                    false
                )
            }
            filaTotal('Envío', venta.costo_envio ? formatearValor(venta.costo_envio, 'dinero') : 'Gratis', false)
            yTotales += 6
            filaTotal('TOTAL', formatearValor(venta.total, 'dinero'), true)
            doc.y = yTotales

            doc.moveDown(3)
            doc.fontSize(8).fillColor('#999999').font('Helvetica')
                .text(
                    'Este comprobante es un recibo interno, sin validez como comprobante fiscal electrónico (CFE) ante la DGI. ' +
                    'Se emite únicamente como respaldo de la compra entre las partes.',
                    izquierda, doc.y, { width: anchoUtil, align: 'center' }
                )

            doc.end()
        } catch (error) {
            reject(error)
        }
    })
}

module.exports = { generarXLSX, generarCSV, generarPDF, generarComprobantePDF, formatearValor, formatearFecha }