import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CartUIProvider } from './context/CartUIContext';
import SiteLayout from './components/SiteLayout';
import { RequireAuth, RequireAdmin } from './components/ProtectedRoute';

import Home from './pages/Home';
import Catalogo from './pages/Catalogo';
import ProductoDetalle from './pages/ProductoDetalle';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import Suscripciones from './pages/Suscripciones';
import SuscripcionCheckout from './pages/SuscripcionCheckout';
import Login from './pages/Login';
import Register from './pages/Register';
import RecuperarPassword from './pages/RecuperarPassword';
import RestablecerPassword from './pages/RestablecerPassword';
import MiCuenta from './pages/MiCuenta';
import MiPedidoDetalle from './pages/MiPedidoDetalle';
import NotFound from './pages/NotFound';

import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import ProductosAdmin from './pages/admin/ProductosAdmin';
import CategoriasAdmin from './pages/admin/CategoriasAdmin';
import NavItemsAdmin from  './pages/admin/NavItemsAdmin';
import ClientesAdmin from './pages/admin/ClientesAdmin';
import CuponesAdmin from './pages/admin/CuponesAdmin';
import VentasAdmin from './pages/admin/VentasAdmin';
import VentaDetalle from './pages/admin/VentaDetalle';
import EntradaMercaderiaAdmin from './pages/admin/EntradaMercaderiaAdmin';
import ReportesAdmin from './pages/admin/ReportesAdmin';
// OJO: el archivo real se llama "planesSuscripcionAdmin.jsx" (p minúscula).
// En Windows/Mac (filesystem case-insensitive) el import con P mayúscula
// funciona igual, pero en Linux/CI (case-sensitive) rompe el build. Se
// corrige el import para que funcione en cualquier entorno.
import PlanesSuscripcionAdmin from './pages/admin/planesSuscripcionAdmin';
// Mismo caso que planesSuscripcionAdmin: nombres de archivo reales en
// minúscula inicial, corregidos para que el build funcione en Linux/CI.
import SuscripcionesAdmin from './pages/admin/suscripcionesAdmin';
import CajaAdmin from './pages/admin/cajaAdmin';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <CartUIProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/catalogo" element={<Catalogo />} />
              <Route path="/productos/:id" element={<ProductoDetalle />} />
              <Route path="/carrito" element={<Carrito />} />
              <Route
                path="/checkout"
                element={
                  <RequireAuth>
                    <Checkout />
                  </RequireAuth>
                }
              />
              <Route path="/suscripciones" element={<Suscripciones />} />
              <Route
                path="/suscripcion/:planId/checkout"
                element={
                  <RequireAuth>
                    <SuscripcionCheckout />
                  </RequireAuth>
                }
              />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/recuperar-password" element={<RecuperarPassword />} />
              <Route path="/restablecer-password" element={<RestablecerPassword />} />
              <Route
                path="/mi-cuenta"
                element={
                  <RequireAuth>
                    <MiCuenta />
                  </RequireAuth>
                }
              />
              <Route
                path="/mis-pedidos/:id"
                element={
                  <RequireAuth>
                    <MiPedidoDetalle />
                  </RequireAuth>
                }
              />

              <Route
                path="/admin"
                element={
                  <RequireAdmin>
                    <AdminLayout />
                  </RequireAdmin>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="productos" element={<ProductosAdmin />} />
                <Route path="categorias" element={<CategoriasAdmin />} />
                <Route path="menu" element={<NavItemsAdmin />} />
                <Route path="clientes" element={<ClientesAdmin />} />
                <Route path="cupones" element={<CuponesAdmin />} />
                <Route path="ventas" element={<VentasAdmin />} />
                <Route path="ventas/:id" element={<VentaDetalle />} />
                <Route path="entrada-mercaderia" element={<EntradaMercaderiaAdmin />} />
                <Route path="reportes" element={<ReportesAdmin />} />
                <Route path="planes-suscripcion" element={<PlanesSuscripcionAdmin />} />
                <Route path="suscripciones" element={<SuscripcionesAdmin />} />
                <Route path="caja" element={<CajaAdmin />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
        </CartUIProvider>
      </CartProvider>
    </AuthProvider>
  );
}