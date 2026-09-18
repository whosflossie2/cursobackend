require("dotenv").config()
let express = require("express")
let cors = require("cors") // 👉 correr antes: npm install cors
let path = require("path")
let app = express()

// SIN esto, el navegador bloquea las peticiones del frontend (localhost:5173)
// hacia esta API (localhost:3000) por política de CORS. Es lo primero que
// vas a necesitar para que el frontend pueda hablar con este backend.
app.use(cors())
app.use(express.json())

// Sirve los archivos de /uploads (las imágenes subidas de productos) como
// estáticos, para que el frontend pueda mostrarlos con una URL directa,
// ej: http://localhost:3000/uploads/productos/123-456.jpg
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

require("./controllers/clientesControllers")(app);
require("./controllers/productosControllers")(app);
require("./controllers/detallesVentasControllers")(app);
require("./controllers/ventasControllers")(app);
require("./controllers/entradaMercaderiaControllers")(app);
require("./controllers/loginControllers")(app);
require("./controllers/categoriasControllers")(app);
require("./controllers/paisesControllers")(app);
require("./controllers/productosImagenesControllers")(app);
require("./controllers/newsletterControllers")(app);
require("./controllers/planesSuscripcionControllers")(app); 
require("./controllers/suscripcionesControllers")(app);  
require("./controllers/navItemsControllers")(app);
// Reportes y exportación a Excel (CSV) / PDF — solo admin.
require("./controllers/reportesControllers")(app);
require("./controllers/cajaControllers")(app);
require("./controllers/comprobantesControllers")(app);
require("./controllers/cuponesControllers")(app);
require("./controllers/FlorenciaControllers")(app)

app.listen(3000, function(){
    console.log("Servidor corriendo en el puerto 3000")
})

/*app.get("/", function(req, res){
    res.send("Hola, bienvenido a mi servidor")
})
app.get("/ensalada/:uno/:dos", function(req, res){
    let uno = req.params.uno
    let dos = req.params.dos
    res.send(`Si, tengo ensalada de ${uno} y ${dos}`)
})
app.post("/ensalada/:uno/:dos", function(req, res){
    let uno = req.params.uno
    let dos = req.params.dos
    res.send(`Si, ya te traigo la ensalada de ${uno} y ${dos}`)
})
app.put("/ensalada/:uno/:dos", function(req, res){
    let uno = req.params.uno
    let dos = req.params.dos
    res.send(`Si, ya le cambio por la ensalada de ${uno} y ${dos}`)
})
app.patch("/ensalada/:uno/:dos", function(req, res){
    let uno = req.params.uno
    let dos = req.params.dos
    res.send(`Si, ya le cambio por la ensalada de ${uno} y ${dos}`)
})
app.delete("/ensalada/:uno/:dos", function(req, res){
    let uno = req.params.uno
    let dos = req.params.dos
    res.send(`Si, ya me llevo la ensalada de ${uno} y ${dos}`)
})
app.post("/login", function(req, res){
    let uno = req.body.uno
    let dos = req.body.dos
    res.send(`Si sos ${uno} y tu contrasena es ${dos}`)
})
app.get("/ensalada/uno/dos", function(req, res){
    res.send(`Entre en el primero`)
})
app.get("/probando", function(req, res){
    res.send("Hola")
})
    */







/*let cuentas = require("./cuentas.js")
console.log (cuentas.sumar(5, 10))
console.log (cuentas.restar(5, 10))
console.log (cuentas.multiplicar(5, 10))
console.log (cuentas.dividir(5, 10))
console.log (cuentas.resto(5, 10))






let miVariable = 5 //string
let miNumero = 11 //number, no lleva comillas, sumar +, restar -, dividir /, multiplicar *, resto %
let miBuleano = true //bull,puede ser true o false
let miNulo = null //null, un dato nulo
let miIndefinido = undefined //undefined, dato no definido

miNumero = 5

let miTaza = {
    color: "blanco", 
    tamano: 400, 
    nueva: false
}
let miArray = ["Hola", 3, true, undefined]
let personas = [
    {
        nombre: "Pedrito",
        edad: 23,
    }, 
    {
        nombre: "Elisa",
        edad: 20
    }, 
 {
        nombre: "Pedrito",
        edad: 23,
    }, 
    {
        nombre: "Elisa",
        edad: 20
    }, 

]

function sumar(a, b) {
    return a + b
}
function saludar(){
    console.log("Hola, como andas?")
}
saludar()
function mostrarNombres(){
    for (let index = 0; index < personas.length; index++) {
        console.log (personas[index].nombre)
    }
}
mostrarNombres()
console.log (sumar(50, 80))

console.log (miNumero % miVariable)
console.log (miTaza.tamano)
console.log (miArray [1])
console.log (personas [personas.length-1].edad) 





let autos = [
    {
        marca: "Vollkswagen",
        puertas: 2,
        colores: ["Blanco", "Rojo", "Azul"]
    },
       {
        marca: "Fiat",
        puertas: 4,
        colores: ["Blanco", "Rojo", "Azul"]
    }
]
console.log (autos[1].colores[0])
for (let index = 0; index < autos[1].colores.length; index++) {
    console.log (autos[1].colores[index])
}







let jugadoras = [
    {
        equipo: "Barcelona",
        posicion: "Mediocampista",
        nombre: "Aitana Bonmati",
        numero: 14 
    },
    {
        equipo: "Chelsea",
        posicion: "Extrema",
        nombre: "Alyssa Thompson",
        numero: 12,
    },
    {
        equipo: "Barcelona",
        posicion: "Centrocampista",
        nombre: "Vicky Lopez",
        numero: 19,
    },
    {
        equipo: "Barcelona",
        posicion: "Delantera",
        nombre: "Claudia Pina",
        numero: 9,
    },
    {
        equipo: "Orlando Pride",
        posicion: "Delantera",
        nombre: "Marta",
        numero: 10, 
    }
]

console.log (jugadoras[2].equipo)

let series = [
 {
    nombre: "Hacks",
    temporadas: 3,
    terminada: true,
 },
 {
    nombre: "The last of us",
    temporadas: 2,
    terminada: false,
 },
 {
    nombre: "Greys Anatomy",
    temporadas: 21,
    terminada: false,
 },
 {
    nombre: "House of the dragon", 
    temporadas: 3,
    terminada: false,
 }
]
for (let index = 0; index < series.length; index++) {
    console.log (series[index].nombre)
    console.log (series[index].terminada)
}
let videogames = [
{
    nombre: "Uncharted",
    genero: "Aventura",
    plataforma: "play station",
    saga: true
},
{
    nombre: "The last of us",
    genero: "accion",
    plataforma: "play station",
    saga: true
},
{
    nombre: "Assasins Creed Shadow",
    genero: "Accion",
    plataforma: "play station",
    saga: true
}
]
for (let index = 0; index < videogames.length; index++) {
    console.log (videogames[index].nombre)
    console.log (videogames[index].saga)
}

let plantas = [
    {
      nombre: "Orquidea",
      color: "violeta",
      necesitasol: false,  
    },
    {
        nombre: "Girasol",
        color: "amarillo",
        necesitasol: true,
    },
    {
        nombre: "Lavanda",
        color: "lila",
        necesitasol: true,
    },
    {
        nombre: "Rosa",
        color: "rojo",
        necesitasol: true,
    },
]
for (let index = 0; index < plantas.length; index++) {
    console.log (plantas[index].nombre)
    console.log (plantas[index].color)
    console.log (plantas[index].necesitasol)
}

let peliculas = [
    {
        nombre: "Scary Movie: Terrorificamente Incorecta",
        genero: ["Comedia", "Terror"],
        estreno: 2026
    },
    {
        nombre: "Son Como Niños 3",
        genero: ["Comedia", "Familia"],
        estreno: 2010
    },
    {
        nombre: "Miss Simpatia",
        genero: ["Comedia", "Suspenso"],
        estreno: 2000
    }
]
for (let index = 0; index < peliculas.length; index++) {
    console.log (peliculas[index].estreno)
}


*/