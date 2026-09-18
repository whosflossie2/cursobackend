-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 18-09-2026 a las 05:42:25
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `ecommerce`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cafes`
--

CREATE TABLE `cafes` (
  `id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `categoria_id` int(10) DEFAULT NULL,
  `pais_id` int(11) NOT NULL,
  `origen` varchar(255) DEFAULT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `proceso` varchar(100) DEFAULT NULL,
  `variedad` varchar(150) DEFAULT NULL,
  `altura` varchar(100) DEFAULT NULL,
  `tueste` varchar(50) DEFAULT NULL,
  `perfil_sabor` varchar(255) DEFAULT NULL,
  `intensidad` tinyint(4) DEFAULT NULL,
  `dulzor` tinyint(4) DEFAULT NULL,
  `acidez` tinyint(4) DEFAULT NULL,
  `cuerpo` tinyint(4) DEFAULT NULL,
  `peso` varchar(50) DEFAULT NULL,
  `formato` varchar(50) DEFAULT NULL,
  `preparacion_recomendada` varchar(255) DEFAULT NULL,
  `ratio_recomendado` varchar(50) DEFAULT NULL,
  `temperatura_recomendada` varchar(50) DEFAULT NULL,
  `historia` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `cafes`
--

INSERT INTO `cafes` (`id`, `producto_id`, `categoria_id`, `pais_id`, `origen`, `tipo`, `proceso`, `variedad`, `altura`, `tueste`, `perfil_sabor`, `intensidad`, `dulzor`, `acidez`, `cuerpo`, `peso`, `formato`, `preparacion_recomendada`, `ratio_recomendado`, `temperatura_recomendada`, `historia`) VALUES
(1, 3, 1, 3, 'Colombia', 'Café de origen', 'Lavado', 'Caturra, Castillo', '1400–1900 msnm', 'Medio', 'Chocolate, caramelo, frutos secos', 3, 4, 3, 4, '250g', 'Grano', 'Espresso, V60 y prensa francesa', '1:16', '92–94 °C', 'Café colombiano equilibrado y dulce, con notas de chocolate y caramelo y un cuerpo agradable.\r\n'),
(2, 5, 1, 3, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(3, 6, 1, 3, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(4, 7, 1, 3, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(5, 8, 2, 29, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(6, 9, 2, 30, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(7, 10, 2, 31, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(8, 11, 3, 30, 'Colombia, Brasil y Etiopía', 'Blend', 'Lavado', 'Caturra, Bourbon', '1200–1800 msnm', 'Medio', 'Chocolate, caramelo, nuez y manzana', 3, 4, 3, 4, '250g', 'Grano', 'Espresso, V60 y prensa francesa', '1:16', '92–94 °C', 'Un blend equilibrado de cafés seleccionados por sus notas dulces y su cuerpo redondo.\r\n'),
(9, 12, 3, 31, 'Etiopía', 'Café de origen', 'Natural', 'Heirloom', '1900–2100 msnm', 'Claro', 'Frutos rojos, jazmín, durazno y miel', 2, 5, 5, 2, '250g', 'Grano', 'V60 y Chemex', '1:16', '92–94 °C', 'Un café de perfil floral y frutal, característico de las altas tierras de Etiopía.'),
(10, 13, 3, 3, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(11, 14, 3, 32, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(12, 15, 4, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(13, 16, 4, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(14, 17, 4, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(15, 18, 4, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(31, 20, 5, 11, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cafeteras`
--

CREATE TABLE `cafeteras` (
  `id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `tipo` varchar(100) DEFAULT NULL,
  `capacidad` varchar(50) DEFAULT NULL,
  `material` varchar(100) DEFAULT NULL,
  `potencia` varchar(50) DEFAULT NULL,
  `dimensiones` varchar(100) DEFAULT NULL,
  `peso` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id`, `nombre`) VALUES
(1, 'Colombia'),
(2, 'mall grab'),
(3, 'Lamill'),
(4, 'Starbucks'),
(5, 'Cafeteras');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cierres_caja`
--

CREATE TABLE `cierres_caja` (
  `id` int(11) NOT NULL,
  `fecha` date NOT NULL,
  `total_sistema` decimal(10,2) NOT NULL DEFAULT 0.00,
  `total_mercado_pago` decimal(10,2) NOT NULL DEFAULT 0.00,
  `total_red_cobranza` decimal(10,2) NOT NULL DEFAULT 0.00,
  `pedidos` int(11) NOT NULL DEFAULT 0,
  `efectivo_esperado` decimal(10,2) DEFAULT NULL,
  `efectivo_contado` decimal(10,2) DEFAULT NULL,
  `diferencia` decimal(10,2) DEFAULT NULL,
  `observaciones` varchar(500) DEFAULT NULL,
  `creado_en` datetime NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `cierres_caja`
--

INSERT INTO `cierres_caja` (`id`, `fecha`, `total_sistema`, `total_mercado_pago`, `total_red_cobranza`, `pedidos`, `efectivo_esperado`, `efectivo_contado`, `diferencia`, `observaciones`, `creado_en`, `actualizado_en`) VALUES
(1, '2026-09-16', 3000.00, 0.00, 3000.00, 2, NULL, NULL, NULL, NULL, '2026-09-16 23:04:28', '2026-09-16 23:04:28');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clientes`
--

CREATE TABLE `clientes` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `email` varchar(50) NOT NULL,
  `direccion` varchar(100) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `activo` bit(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`id`, `nombre`, `email`, `direccion`, `telefono`, `activo`) VALUES
(1, 'Paula', 'paulo07@gmail.com', 'avenida saravia 381', '098736352', b'0'),
(2, 'Rodrigo', 'rodirgopperze@gmail.com', 'Gorlero', '092346575', b'1'),
(3, 'Julia', 'julia03md@gmail.com', 'Av aparicio s/n', '0945678123', b'1'),
(6, 'Sabrina', 'sabrinapereira98@gmail.com', 'Francisco Munoz s/n', '097634812', b'1'),
(7, 'Ramiro', 'Ramiroavellaneda@gmail.com', 'Av Libertadora', '091238764', b'1'),
(8, 'Agustina', 'Agustina_rr3@gmail.com', 'Av. Rivera 4567, Pocitos', '0923746198', b'1'),
(9, 'Samuel', 'smuSamuel@gmail.com', 'Constituyente 1621, Centro', '091132549', b'1'),
(10, 'Florencia', 'florfmdz@gmail.com', 'Camino Lussich, La Barra', '0953981673', b'1'),
(11, 'Soledad', 'solymar@gmail.com', 'Av. Francia, Playa Mansa', '094501729', b'1'),
(12, 'Marcos', 'marcosrommmero@gmail.com', 'Av. Roosevelt Parada 5', '099234719', b'1'),
(13, 'Taylor', 'taylorswf13@gmail.com', 'Rhode Island', '091863019', b'1'),
(15, 'flor', '000flor@gmail.com', '', '', b'1'),
(16, 'Nicolas', 'nicolasf@gmail.com', '', '', b'1'),
(17, 'florencia', 'florencia123@gmail.com', '', '', b'1'),
(18, 'marcos', 'marcos01@gmail.com', '', '', b'1'),
(19, 'florencia', '000florenciaf@gmail.com', '', '', b'1'),
(20, 'Romina', 'losfuentesmendez@gmail.com', '', '', b'1'),
(21, 'Maria Florencia', 'florenciafuentesmdz@gmail.com', '', '', b'1'),
(22, 'Maria', 'losfuentesmendez@gmail.com', '', '', b'1'),
(23, 'FLO', 'losfuentesmendez@gmail.com', '', '', b'1'),
(24, 'Nestor', 'nestorpl5007@gmail.com', '', '', b'1'),
(25, 'ramon', 'ramonramon07lm@gmail.com', '', '', b'1'),
(26, 'Esteban', 'mresteban5@gmail.com', '', '', b'1'),
(27, 'Martha', 'marthita23@gmail.com', '', '', b'1'),
(28, 'German', 'germanper7@gmail.com', '', '', b'1'),
(29, 'Florencia', 'florenciamdz@gmail.com', '', '', b'1'),
(30, 'Luana', 'luanasteuy09@gmail.com', '', '', b'1'),
(31, 'Nahuel', 'nahuelllllopez@gmail.com', '', '', b'1'),
(32, 'Valentin', 'valentintcoffee@gmail.com', '', '', b'1'),
(33, 'Florencia', 'floren1922@gmail.com', '', '', b'1'),
(34, 'Martin', 'martinpop@gmail.com', '', '', b'1'),
(35, 'Florencia', '000florenciaf@gmail.com', '', '', b'1'),
(36, 'Agustin', 'agusagus132@gmail.com', '', '', b'1');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `comprobantes`
--

CREATE TABLE `comprobantes` (
  `id` int(11) NOT NULL,
  `venta_id` int(11) NOT NULL,
  `serie` varchar(10) NOT NULL DEFAULT 'A',
  `numero` int(11) NOT NULL,
  `fecha_emision` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `comprobantes`
--

INSERT INTO `comprobantes` (`id`, `venta_id`, `serie`, `numero`, `fecha_emision`) VALUES
(1, 35, 'A', 1, '2026-09-16 21:46:11');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cupones`
--

CREATE TABLE `cupones` (
  `id` int(11) NOT NULL,
  `codigo` varchar(50) NOT NULL,
  `tipo_descuento` enum('porcentaje','monto_fijo') NOT NULL DEFAULT 'porcentaje',
  `valor` decimal(10,2) NOT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `cupones`
--

INSERT INTO `cupones` (`id`, `codigo`, `tipo_descuento`, `valor`, `fecha_vencimiento`, `activo`) VALUES
(1, 'BIENVENIDA10', 'porcentaje', 10.00, '2026-09-30', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalles_ventas`
--

CREATE TABLE `detalles_ventas` (
  `id` int(11) NOT NULL,
  `venta_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `precio` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `detalles_ventas`
--

INSERT INTO `detalles_ventas` (`id`, `venta_id`, `producto_id`, `cantidad`, `precio`) VALUES
(4, 1, 3, 2, 200.00),
(6, 13, 3, 1, 1358.00),
(7, 13, 5, 1, 999.00),
(8, 15, 6, 1, 300.00),
(9, 15, 7, 1, 300.00),
(10, 16, 5, 1, 290.00),
(11, 16, 7, 1, 300.00),
(12, 16, 9, 1, 250.00),
(13, 17, 3, 1, 250.00),
(14, 18, 5, 1, 290.00),
(15, 19, 3, 1, 250.00),
(16, 19, 5, 1, 290.00),
(17, 20, 9, 1, 250.00),
(18, 20, 10, 1, 290.00),
(19, 21, 9, 1, 250.00),
(20, 21, 10, 1, 290.00),
(21, 22, 6, 2, 300.00),
(22, 22, 3, 1, 250.00),
(23, 22, 11, 1, 280.00),
(24, 23, 3, 1, 250.00),
(25, 23, 6, 1, 300.00),
(26, 23, 12, 1, 320.00),
(27, 23, 14, 1, 305.00),
(28, 23, 11, 7, 280.00),
(29, 24, 7, 1, 300.00),
(30, 24, 5, 1, 290.00),
(31, 24, 15, 1, 550.00),
(32, 24, 17, 1, 510.00),
(34, 24, 13, 1, 310.00),
(35, 24, 11, 4, 280.00),
(36, 25, 10, 1, 290.00),
(37, 25, 6, 1, 300.00),
(38, 25, 5, 1, 290.00),
(39, 25, 11, 2, 280.00),
(40, 26, 5, 2, 290.00),
(41, 26, 8, 10, 300.00),
(42, 27, 18, 1, 510.00),
(43, 27, 17, 1, 510.00),
(44, 28, 20, 1, 560.00),
(45, 28, 11, 1, 280.00),
(46, 29, 3, 1, 250.00),
(47, 29, 6, 1, 300.00),
(48, 29, 9, 1, 250.00),
(49, 29, 14, 1, 305.00),
(50, 29, 20, 1, 560.00),
(51, 30, 5, 1, 290.00),
(52, 30, 6, 1, 300.00),
(53, 30, 9, 1, 250.00),
(54, 31, 3, 1, 250.00),
(55, 31, 5, 1, 290.00),
(56, 32, 16, 1, 510.00),
(57, 32, 18, 1, 510.00),
(58, 32, 21, 1, 890.00),
(59, 32, 7, 1, 300.00),
(60, 33, 17, 1, 510.00),
(61, 33, 18, 1, 510.00),
(62, 34, 5, 1, 290.00),
(63, 34, 13, 1, 310.00),
(64, 34, 18, 1, 510.00),
(65, 35, 12, 1, 320.00),
(66, 35, 13, 1, 310.00),
(67, 35, 20, 1, 560.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `entrada_mercaderia`
--

CREATE TABLE `entrada_mercaderia` (
  `id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `proveedor` varchar(150) DEFAULT NULL,
  `fecha` date NOT NULL,
  `cantidad` int(11) NOT NULL,
  `costo` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `entrada_mercaderia`
--

INSERT INTO `entrada_mercaderia` (`id`, `producto_id`, `proveedor`, `fecha`, `cantidad`, `costo`) VALUES
(4, 10, 'Distribuidora Ejemplo', '2026-09-08', 40, 540.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `florencia`
--

CREATE TABLE `florencia` (
  `id` int(10) NOT NULL,
  `contenido` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `imagenes`
--

CREATE TABLE `imagenes` (
  `id` int(7) NOT NULL,
  `url` varchar(1000) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `imagenes`
--

INSERT INTO `imagenes` (`id`, `url`) VALUES
(2, '/uploads/productos/1788913782658-466473336.jpg'),
(3, '/uploads/productos/1788913782732-314583803.jpg'),
(4, '/uploads/productos/1788978794107-376250631.jpg'),
(5, '/uploads/productos/1788978794144-736078877.jpg');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `nav_items`
--

CREATE TABLE `nav_items` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `url` varchar(255) NOT NULL,
  `orden` int(11) NOT NULL DEFAULT 0,
  `activo` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `nav_items`
--

INSERT INTO `nav_items` (`id`, `nombre`, `url`, `orden`, `activo`) VALUES
(1, 'Suscripcion', '/Suscripciones', 0, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `newsletter`
--

CREATE TABLE `newsletter` (
  `id` int(11) NOT NULL,
  `email` varchar(150) NOT NULL,
  `fecha` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `newsletter`
--

INSERT INTO `newsletter` (`id`, `email`, `fecha`) VALUES
(1, '000florenciaf@gmail.com', '2026-09-08 22:43:40'),
(2, 'losfuentesmendez@gmail.com', '2026-09-08 23:55:18');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `numeracion_comprobantes`
--

CREATE TABLE `numeracion_comprobantes` (
  `serie` varchar(10) NOT NULL,
  `ultimo_numero` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `numeracion_comprobantes`
--

INSERT INTO `numeracion_comprobantes` (`serie`, `ultimo_numero`) VALUES
('A', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `paises`
--

CREATE TABLE `paises` (
  `id` int(3) NOT NULL,
  `nombre` varchar(200) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `paises`
--

INSERT INTO `paises` (`id`, `nombre`) VALUES
(1, 'Austria'),
(2, 'Tailandia'),
(3, 'Colombia'),
(4, 'Paraguay'),
(5, 'Alemania'),
(7, 'Argentina'),
(9, 'Dinamarca'),
(10, 'Indonesia\r\n'),
(11, 'Italia'),
(12, 'Malasia'),
(13, 'Mexico'),
(14, 'Rusia'),
(15, 'Peru'),
(16, 'Puerto Rico'),
(17, 'Panama'),
(18, 'Turquia'),
(19, 'Nepal'),
(20, 'Nicaragua'),
(21, 'Cabo Verde'),
(22, 'Croacia'),
(23, 'Canada'),
(24, 'Corea del Sur'),
(25, 'Venezuela'),
(26, 'Vietmnam'),
(27, 'Japon'),
(28, 'Jamaica'),
(29, 'Honduras\r\n'),
(30, 'Brazil'),
(31, 'Ethiopia'),
(32, 'Kenya');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `planes_suscripcion`
--

CREATE TABLE `planes_suscripcion` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `frecuencia` enum('semanal','quincenal','mensual') NOT NULL DEFAULT 'mensual',
  `gramos` int(11) NOT NULL,
  `precio` decimal(10,2) NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `planes_suscripcion`
--

INSERT INTO `planes_suscripcion` (`id`, `nombre`, `descripcion`, `frecuencia`, `gramos`, `precio`, `activo`) VALUES
(1, 'Plan Explorador', 'Un origen distinto cada mes, para descubrir', 'mensual', 250, 450.00, 1),
(2, 'Plan Fiel', 'Tu blend favorito, todos los meses', 'mensual', 500, 800.00, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id` int(10) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `precio` decimal(10,2) NOT NULL,
  `stock` int(10) NOT NULL,
  `stock_minimo` int(11) NOT NULL DEFAULT 5,
  `alerta_stock_bajo_enviada` tinyint(1) NOT NULL DEFAULT 0,
  `categoria_id` int(10) NOT NULL,
  `pais_id` int(3) NOT NULL,
  `imagen` varchar(500) DEFAULT NULL,
  `tipo_producto` enum('cafe','cafetera') NOT NULL DEFAULT 'cafe'
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id`, `nombre`, `precio`, `stock`, `stock_minimo`, `alerta_stock_bajo_enviada`, `categoria_id`, `pais_id`, `imagen`, `tipo_producto`) VALUES
(3, 'Coffee QUERIDA Colombia', 250.00, 0, 5, 0, 1, 3, 'https://images.unsplash.com/photo-1775434336035-e52be4790dc1?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(5, 'Coffee QUERIDA Colombia ', 290.00, 4, 5, 0, 1, 3, 'https://images.unsplash.com/photo-1775434584302-7febda6cdbc3?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(6, 'Coffee QUERIDA Colombia', 300.00, 7, 5, 0, 1, 3, 'https://images.unsplash.com/photo-1775434817307-75065e190656?q=80&w=1322&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(7, 'Coffee QUERIDA Colombia', 300.00, 9, 5, 0, 1, 3, 'https://images.unsplash.com/photo-1775434840573-f97c95179e39?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(8, 'Mall Grab HONDURAS', 300.00, 0, 5, 0, 2, 29, 'https://images.unsplash.com/photo-1581314270153-22271bbac3d4?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(9, 'Mall Grab BRAZIL', 250.00, 8, 5, 0, 2, 30, 'https://images.unsplash.com/photo-1581314270167-d61244beb969?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(10, 'Mall Grab ETHIOPIA', 290.00, 9, 5, 0, 2, 31, 'https://images.unsplash.com/photo-1581314270359-92246ccad40e?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(11, 'Velvet', 280.00, 2, 5, 0, 3, 30, 'https://images.unsplash.com/photo-1581367925753-7e4e6490c08a?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(12, 'Banko Cotiti', 320.00, 4, 5, 1, 3, 31, 'https://images.unsplash.com/photo-1581367925718-3efb0b54d551?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(13, 'Tres de Caldas', 310.00, 3, 5, 1, 3, 3, 'https://images.unsplash.com/photo-1581367925714-3c4e4860a54e?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(14, 'Chania Estate', 305.00, 1, 5, 0, 3, 32, 'https://images.unsplash.com/photo-1581367925731-086c0f4983b3?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(15, 'Honey & Madagascar', 550.00, 29, 5, 0, 4, 1, 'https://images.unsplash.com/photo-1621971667209-ff90c4b92146?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(16, 'Pike Place', 510.00, 28, 5, 0, 4, 1, 'https://images.unsplash.com/photo-1621971866884-4459f3b116d6?q=80&w=736&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(17, 'Costa Rica', 510.00, 27, 5, 0, 4, 1, 'https://images.unsplash.com/photo-1621970387473-bf35d3194df7?q=80&w=736&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(18, 'Honey & Madagascar Vainilla', 510.00, 16, 5, 0, 4, 1, 'https://images.unsplash.com/photo-1621971742205-14c65a9097be?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(20, 'Cafetera Bialetti', 560.00, 0, 5, 0, 5, 11, 'https://images.unsplash.com/photo-1655389156484-cec191012d8e?q=80&w=764&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe'),
(21, 'MoccaMaster', 890.00, 1, 5, 0, 5, 5, 'https://images.unsplash.com/photo-1678224880435-2d6bbb30eb0a?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 'cafe');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos_imagenes`
--

CREATE TABLE `productos_imagenes` (
  `id` int(7) NOT NULL,
  `imagenes_id` int(7) NOT NULL,
  `productos_id` int(7) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `productos_imagenes`
--

INSERT INTO `productos_imagenes` (`id`, `imagenes_id`, `productos_id`) VALUES
(4, 4, 20),
(5, 5, 20);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `rol`
--

CREATE TABLE `rol` (
  `id` int(5) NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `suscripciones`
--

CREATE TABLE `suscripciones` (
  `id` int(11) NOT NULL,
  `cliente_id` int(11) NOT NULL,
  `plan_id` int(11) NOT NULL,
  `estado` enum('activa','pausada','cancelada') NOT NULL DEFAULT 'activa',
  `tipo_envio` enum('domicilio','retiro') NOT NULL DEFAULT 'domicilio',
  `departamento` varchar(50) DEFAULT NULL,
  `ciudad` varchar(100) DEFAULT NULL,
  `direccion` varchar(150) DEFAULT NULL,
  `numero` varchar(20) DEFAULT NULL,
  `apartamento` varchar(20) DEFAULT NULL,
  `metodo_pago` enum('mercado_pago','red_cobranza') NOT NULL,
  `nombre_cliente` varchar(100) DEFAULT NULL,
  `apellido_cliente` varchar(100) DEFAULT NULL,
  `email_cliente` varchar(150) DEFAULT NULL,
  `telefono_cliente` varchar(50) DEFAULT NULL,
  `fecha_inicio` datetime DEFAULT current_timestamp(),
  `proxima_entrega` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `suscripciones`
--

INSERT INTO `suscripciones` (`id`, `cliente_id`, `plan_id`, `estado`, `tipo_envio`, `departamento`, `ciudad`, `direccion`, `numero`, `apartamento`, `metodo_pago`, `nombre_cliente`, `apellido_cliente`, `email_cliente`, `telefono_cliente`, `fecha_inicio`, `proxima_entrega`) VALUES
(1, 32, 2, 'activa', 'retiro', NULL, NULL, NULL, NULL, NULL, 'mercado_pago', 'Valentin', 'Bustamante', 'valentintcoffee@gmail.com', '098239640', '2026-09-15 17:56:03', '2026-10-15'),
(2, 33, 2, 'activa', 'retiro', NULL, NULL, NULL, NULL, NULL, 'mercado_pago', 'Florencia', 'Mendez', 'floren1922@gmail.com', '0987463576', '2026-09-15 20:10:52', '2026-10-15');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` int(50) NOT NULL,
  `cliente_id` int(7) NOT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_token_expira` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `rol`, `cliente_id`, `reset_token`, `reset_token_expira`) VALUES
(1, 'Flor', 'fmdz@gmail.com', '$2b$10$OZKhC6plQPK3ld/FwtHPAOm89h9j65Rx8aKGOHmmSubeKRtZDFc5W', 1, 0, NULL, NULL),
(2, 'Lourdez', 'lourdez34@gmail.com', '$2b$10$AzVsTiDwytGC47W7B1C3NusBTBs8K6CtNf384nnepHDtUsHaYhFXa', 1, 0, NULL, NULL),
(4, 'Martin', 'martincp@gmail.com', '$2b$10$.UFzbjHQfGsNUFlI7/bOguc.MoXCVU.D9HBh/KRkmvcWywKwU04oW', 1, 0, NULL, NULL),
(6, 'Samuel', 'Samuel@gmail.com', '$2b$10$nQtRJgO8N07QYwLg267XmODRFfG0Y0ktEDltBLqAdRv0os4BYbx/u', 2, 0, NULL, NULL),
(9, 'Lopez', 'lopez@gmail.com', '$2b$10$cpTcuni3U.rF.6pwg9xDWOO.4EW03q4Hn0D/aO/pcY93oyhz.L7RS', 2, 0, NULL, NULL),
(10, 'Maria', 'maria@gmail.com', '$2b$10$rli1amRekkhWMMyzvspe2uhRIOnZgJyYmXKDnovszMWlak3QBbXf2', 2, 0, NULL, NULL),
(11, 'Eduardo', 'eduardoffmd@gmail.com', '$2b$10$btaQkbQLALnJdnx2h6yEy.M8ardsqXXqu.okN5fQNMN6Fro.I7zpW', 1, 1, NULL, NULL),
(13, 'Maria', 'maria50@gmail.com', '$2b$10$JV2Bczf65/7rAwYVk7iIPetr/uqN7GqZmFUv95KrHSjicr2ViOOyO', 2, 0, NULL, NULL),
(14, 'Nicolas', 'Nicolas5050@gmail.com', '$2b$10$DVIAjSiuAKELnExKyV6Ce.IIscQE2BlQB9H/Wh8YtRo0dQ3tiDSOq', 2, 15, NULL, NULL),
(15, 'Martina', 'Martinnna@gmail.com', '$2b$10$d01.BodZoXu1UjfchFO.t.BNuNMslDglIKJxI1n4oLk3KNdfFwPxy', 2, 16, NULL, NULL),
(16, 'florencia', 'florencia123@gmail.com', '$2b$10$w.jWnMVuewkAu.an8LiwGuDU5eeM2x..7FX1DeF9MCd28uQxUrZP6', 2, 17, NULL, NULL),
(17, 'marcos', 'marcos01@gmail.com', '$2b$10$vvB0rrU9AmxfKwUFJzlD/Oe.VY5nUviGz78ywfi/Bj5zWUmd8ADpe', 1, 18, NULL, NULL),
(20, 'Maria Florencia', 'florenciafuentesmdz@gmail.com', '$2b$10$ljQeK3YijWdh4zb36OfNJO/l.HPW/WbAfWa5Urpfwtn9A1QGQoLpK', 2, 21, NULL, NULL),
(23, 'Nestor', 'nestorpl5007@gmail.com', '$2b$10$LvefpKYp9FkmHaAhxhVUB.EuOis0ahuoXhhMDmZO6HyJHiL3pw./W', 2, 24, NULL, NULL),
(24, 'ramon', 'ramonramon07lm@gmail.com', '$2b$10$uLZvZvaEga0Th5eeQALaoOkz0k40sUE1r/lE/mVMKysb4iY7hVZTK', 2, 25, NULL, NULL),
(25, 'Esteban', 'mresteban5@gmail.com', '$2b$10$4cdFwlcTTL1UPRIrZgMaKeq7XaQ96TWqhsZciJUJuRYVHN7GfxMnW', 2, 26, NULL, NULL),
(26, 'Martha', 'marthita23@gmail.com', '$2b$10$6YhA8MZUQ3Yp9Dkfb0Ny2ujfYmbcWOyP0Bq6gKGqFF1jwQ/0zpBiu', 2, 27, NULL, NULL),
(27, 'Admin', 'tu-email@ejemplo.com', '$2b$10$PzRTQwK87MMe76WFCGUmO.KkX15ry6W7KKxPfuTKL28Lcecg4d/RW', 1, 0, NULL, NULL),
(28, 'German', 'germanper7@gmail.com', '$2b$10$XX5jLW1CInnRMDfffBtul.kq6dlLXWnNAtSjFyYfkjGcaTj58Pr9O', 2, 28, NULL, NULL),
(29, 'Florencia', 'florenciamdz@gmail.com', '$2b$10$CMu4se4qpx3LducJnHFp1uhicRMOLTZpQtC1hVOj.hE0ZPaHK57n.', 2, 29, NULL, NULL),
(30, 'Luana', 'luanasteuy09@gmail.com', '$2b$10$AiToGcI3oKYw66K2oi8cLuHl5WLWc4jjod2P9QoHC.b5U5K86tRc6', 2, 30, NULL, NULL),
(31, 'Nahuel', 'nahuelllllopez@gmail.com', '$2b$10$iOCnMdALwFl.1wTSjNAlsuw1E.HzUiA9AwLpocqeX5atFXj2SaEuW', 2, 31, NULL, NULL),
(32, 'Valentin', 'valentintcoffee@gmail.com', '$2b$10$p6uR20.JSDfk/EvcpS0kHu9VTbZAAVdBUUiKGwUyfy5D6FcKCE6T6', 2, 32, NULL, NULL),
(33, 'Florencia', 'floren1922@gmail.com', '$2b$10$tS4JVBpZpCKwba84VB2nVu70DxSB4n89ApTtJOthK87MG5vUkSv22', 2, 33, NULL, NULL),
(34, 'Martin', 'martinpop@gmail.com', '$2b$10$KU0LhR039n8Vf0dNX.YEPukE.CTjiKY5utUsqPevZHhoeIWLYf4fu', 2, 34, NULL, NULL),
(35, 'Florencia', '000florenciaf@gmail.com', '$2b$10$9zVgnoXLoyUjiPwrqHUM2eVu2mLdJZIKGLZyw8yKfKtAIZaf5SEC2', 2, 35, NULL, NULL),
(36, 'Agustin', 'agusagus132@gmail.com', '$2b$10$FO1GMKdy5dDD22xTLV8cYutYCcd6mmL9oqYvnEDa29t1hekE078U6', 2, 36, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(10) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `email` varchar(50) NOT NULL,
  `password` varchar(50) NOT NULL,
  `rol` int(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ventas`
--

CREATE TABLE `ventas` (
  `id` int(11) NOT NULL,
  `cliente_id` int(11) NOT NULL,
  `fecha` date NOT NULL DEFAULT current_timestamp(),
  `total` decimal(10,2) NOT NULL,
  `estado` enum('pendiente','pagado','preparando','enviado','entregado','cancelado') NOT NULL DEFAULT 'pendiente',
  `departamento` varchar(50) DEFAULT NULL,
  `costo_envio` decimal(10,2) NOT NULL DEFAULT 0.00,
  `tipo_envio` enum('domicilio','retiro') NOT NULL DEFAULT 'domicilio',
  `metodo_pago` enum('mercado_pago','red_cobranza') NOT NULL DEFAULT 'mercado_pago',
  `cupon_codigo` varchar(50) DEFAULT NULL,
  `descuento` decimal(10,2) NOT NULL DEFAULT 0.00,
  `nombre_cliente` varchar(100) DEFAULT NULL,
  `apellido_cliente` varchar(100) DEFAULT NULL,
  `email_cliente` varchar(150) DEFAULT NULL,
  `telefono_cliente` varchar(50) DEFAULT NULL,
  `ciudad` varchar(100) DEFAULT NULL,
  `numero` varchar(20) DEFAULT NULL,
  `apartamento` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `ventas`
--

INSERT INTO `ventas` (`id`, `cliente_id`, `fecha`, `total`, `estado`, `departamento`, `costo_envio`, `tipo_envio`, `metodo_pago`, `cupon_codigo`, `descuento`, `nombre_cliente`, `apellido_cliente`, `email_cliente`, `telefono_cliente`, `ciudad`, `numero`, `apartamento`) VALUES
(1, 1, '2026-08-16', 1500.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(2, 1, '2026-08-16', 1198.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(3, 1, '2026-09-01', 1198.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(4, 1, '0000-00-00', 1298.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(5, 1, '2026-09-01', 1358.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(6, 1, '2026-09-01', 1358.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(7, 1, '2026-09-01', 1358.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(8, 1, '2026-09-01', 1358.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(9, 1, '2026-09-01', 1358.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(10, 1, '2026-09-01', 1358.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(11, 1, '2026-09-01', 1358.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(12, 1, '2026-09-01', 1358.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(13, 1, '2026-09-01', 1358.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(15, 15, '2026-09-08', 600.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(16, 16, '2026-09-08', 840.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(17, 17, '2026-09-08', 250.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(18, 18, '2026-09-08', 290.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(19, 19, '2026-09-08', 540.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(20, 20, '2026-09-08', 540.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(21, 20, '2026-09-08', 540.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(22, 21, '2026-09-08', 1130.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(23, 20, '2026-09-08', 3135.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(24, 23, '2026-09-08', 3319.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(25, 24, '2026-09-09', 1440.00, 'entregado', NULL, 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(26, 25, '2026-09-09', 3580.00, 'entregado', 'Montevideo', 0.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(27, 26, '2026-09-09', 1370.00, 'entregado', 'Colonia', 350.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(28, 27, '2026-09-09', 1190.00, 'entregado', 'Salto', 350.00, 'domicilio', 'mercado_pago', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(29, 28, '2026-09-09', 2015.00, 'entregado', 'Treinta y Tres', 350.00, 'domicilio', 'red_cobranza', NULL, 0.00, 'German', 'Pereira', 'germanper7@gmail.com', '0987525363', 'Treinta y Tres', '33000', NULL),
(30, 29, '2026-09-10', 1190.00, 'entregado', 'Treinta y Tres', 350.00, 'domicilio', 'mercado_pago', NULL, 0.00, 'Florencia', 'Fuentes', 'florenciamdz@gmail.com', '098622468', 'Treinta y Tres', '381', NULL),
(31, 30, '2026-09-15', 890.00, 'entregado', 'Artigas', 350.00, 'domicilio', 'red_cobranza', NULL, 0.00, 'Luana', 'Ramirez', 'luanasteuy09@gmail.com', '098543987', 'Artigas', '909', NULL),
(32, 31, '2026-09-15', 2560.00, 'entregado', 'Salto', 350.00, 'domicilio', 'mercado_pago', NULL, 0.00, 'Nahuel', 'Lopez', 'nahuelllllopez@gmail.com', '123456789', 'Salto', '531', NULL),
(33, 34, '2026-09-15', 1170.00, 'entregado', 'Montevideo', 150.00, 'domicilio', 'red_cobranza', NULL, 0.00, 'Martin', 'Lopez', 'martinpop@gmail.com', '098532758', 'Montevideo', '1870', NULL),
(34, 35, '2026-09-16', 1460.00, 'pendiente', 'Treinta y Tres', 350.00, 'domicilio', 'red_cobranza', NULL, 0.00, 'Florencia', 'Fuentes', '000florenciaf@gmail.com', '098622468', 'Treinta y Tres', '381', NULL),
(35, 36, '2026-09-16', 1540.00, 'entregado', 'Maldonado', 350.00, 'domicilio', 'red_cobranza', NULL, 0.00, 'Agustin', 'Ramirez', 'agusagus132@gmail.com', '098345678', 'Punta del Este', '13', NULL);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `cafes`
--
ALTER TABLE `cafes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_cafe_producto` (`producto_id`);

--
-- Indices de la tabla `cafeteras`
--
ALTER TABLE `cafeteras`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_cafetera_producto` (`producto_id`);

--
-- Indices de la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `cierres_caja`
--
ALTER TABLE `cierres_caja`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_cierre_fecha` (`fecha`);

--
-- Indices de la tabla `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `comprobantes`
--
ALTER TABLE `comprobantes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_comprobante_venta` (`venta_id`),
  ADD UNIQUE KEY `uq_comprobante_serie_numero` (`serie`,`numero`);

--
-- Indices de la tabla `cupones`
--
ALTER TABLE `cupones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo` (`codigo`);

--
-- Indices de la tabla `detalles_ventas`
--
ALTER TABLE `detalles_ventas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `venta_id` (`venta_id`),
  ADD KEY `producto_id` (`producto_id`);

--
-- Indices de la tabla `entrada_mercaderia`
--
ALTER TABLE `entrada_mercaderia`
  ADD PRIMARY KEY (`id`),
  ADD KEY `producto_id` (`producto_id`),
  ADD KEY `idx_proveedor` (`proveedor`);

--
-- Indices de la tabla `florencia`
--
ALTER TABLE `florencia`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `imagenes`
--
ALTER TABLE `imagenes`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `nav_items`
--
ALTER TABLE `nav_items`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `newsletter`
--
ALTER TABLE `newsletter`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indices de la tabla `numeracion_comprobantes`
--
ALTER TABLE `numeracion_comprobantes`
  ADD PRIMARY KEY (`serie`);

--
-- Indices de la tabla `paises`
--
ALTER TABLE `paises`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `planes_suscripcion`
--
ALTER TABLE `planes_suscripcion`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `categoria_id` (`categoria_id`),
  ADD KEY `productos_ibfk_2` (`pais_id`);

--
-- Indices de la tabla `productos_imagenes`
--
ALTER TABLE `productos_imagenes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `productos_imagenes_ibfk_1` (`imagenes_id`),
  ADD KEY `productos_imagenes_ibfk_2` (`productos_id`);

--
-- Indices de la tabla `rol`
--
ALTER TABLE `rol`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `suscripciones`
--
ALTER TABLE `suscripciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cliente_id` (`cliente_id`),
  ADD KEY `plan_id` (`plan_id`);

--
-- Indices de la tabla `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `rol` (`rol`);

--
-- Indices de la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cliente_id` (`cliente_id`),
  ADD KEY `idx_fecha` (`fecha`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `cafes`
--
ALTER TABLE `cafes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT de la tabla `cafeteras`
--
ALTER TABLE `cafeteras`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `cierres_caja`
--
ALTER TABLE `cierres_caja`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `clientes`
--
ALTER TABLE `clientes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT de la tabla `comprobantes`
--
ALTER TABLE `comprobantes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `cupones`
--
ALTER TABLE `cupones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `detalles_ventas`
--
ALTER TABLE `detalles_ventas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=68;

--
-- AUTO_INCREMENT de la tabla `entrada_mercaderia`
--
ALTER TABLE `entrada_mercaderia`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `florencia`
--
ALTER TABLE `florencia`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `imagenes`
--
ALTER TABLE `imagenes`
  MODIFY `id` int(7) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `nav_items`
--
ALTER TABLE `nav_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `newsletter`
--
ALTER TABLE `newsletter`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `paises`
--
ALTER TABLE `paises`
  MODIFY `id` int(3) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT de la tabla `planes_suscripcion`
--
ALTER TABLE `planes_suscripcion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT de la tabla `productos_imagenes`
--
ALTER TABLE `productos_imagenes`
  MODIFY `id` int(7) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `rol`
--
ALTER TABLE `rol`
  MODIFY `id` int(5) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `suscripciones`
--
ALTER TABLE `suscripciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `ventas`
--
ALTER TABLE `ventas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `cafes`
--
ALTER TABLE `cafes`
  ADD CONSTRAINT `fk_cafe_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `cafeteras`
--
ALTER TABLE `cafeteras`
  ADD CONSTRAINT `fk_cafetera_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `detalles_ventas`
--
ALTER TABLE `detalles_ventas`
  ADD CONSTRAINT `detalles_ventas_ibfk_1` FOREIGN KEY (`venta_id`) REFERENCES `ventas` (`id`),
  ADD CONSTRAINT `detalles_ventas_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`);

--
-- Filtros para la tabla `entrada_mercaderia`
--
ALTER TABLE `entrada_mercaderia`
  ADD CONSTRAINT `entrada_mercaderia_ibfk_1` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`);

--
-- Filtros para la tabla `productos`
--
ALTER TABLE `productos`
  ADD CONSTRAINT `productos_ibfk_1` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`),
  ADD CONSTRAINT `productos_ibfk_2` FOREIGN KEY (`pais_id`) REFERENCES `paises` (`id`);

--
-- Filtros para la tabla `productos_imagenes`
--
ALTER TABLE `productos_imagenes`
  ADD CONSTRAINT `productos_imagenes_ibfk_1` FOREIGN KEY (`imagenes_id`) REFERENCES `imagenes` (`id`),
  ADD CONSTRAINT `productos_imagenes_ibfk_2` FOREIGN KEY (`productos_id`) REFERENCES `productos` (`id`);

--
-- Filtros para la tabla `suscripciones`
--
ALTER TABLE `suscripciones`
  ADD CONSTRAINT `suscripciones_ibfk_1` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`),
  ADD CONSTRAINT `suscripciones_ibfk_2` FOREIGN KEY (`plan_id`) REFERENCES `planes_suscripcion` (`id`);

--
-- Filtros para la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`rol`) REFERENCES `rol` (`id`);

--
-- Filtros para la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD CONSTRAINT `ventas_ibfk_1` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
