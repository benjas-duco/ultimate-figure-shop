import { useMemo } from 'react';
import { Navigate, Routes, Route, useLocation } from 'react-router-dom';
import { staffApi } from './api.js';
import { useAuth } from './auth/useAuth.js';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Product from './pages/Product.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import Catalogo from './pages/Catalogo.jsx';
import Nosotros from './pages/Nosotros.jsx';
import Blogs from './pages/Blogs.jsx';
import BlogDetail from './pages/BlogDetail.jsx';
import Contacto from './pages/Contacto.jsx';
import Categorias from './pages/Categorias.jsx';
import Ofertas from './pages/Ofertas.jsx';
import Carrito from './pages/Carrito.jsx';
import Checkout from './pages/Checkout.jsx';
import PagoCorrecto from './pages/PagoCorrecto.jsx';
import PagoError from './pages/PagoError.jsx';
import AdminProducts from './pages/AdminProducts.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import Shipping from './pages/Shipping.jsx';

function RequireRole({ roles, children }) {
  const { signedIn, user, checking, profileError, retryProfile } = useAuth();
  const { pathname, search, hash } = useLocation();

  if (!signedIn) return <Navigate to="/login" replace state={{ from: pathname + search + hash }} />;
  if (checking) return <main className="container py-4"><p role="status">Verificando permisos…</p></main>;
  if (profileError) {
    return (
      <main className="container py-4">
        <p role="alert" className="alert alert-danger">{profileError.message}</p>
        <button type="button" className="btn btn-outline-dark" onClick={retryProfile}>Reintentar</button>
      </main>
    );
  }
  if (!roles.includes(user?.role)) {
    return <main className="container py-4"><p role="alert">Tu cuenta no tiene acceso a esta página.</p></main>;
  }
  return children;
}

export default function App() {
  const { authorized, user } = useAuth();
  const staff = useMemo(() => staffApi(authorized), [authorized]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="figure/:id" element={<Product />} />
        <Route path="catalogo" element={<Catalogo />} />
        <Route path="nosotros" element={<Nosotros />} />
        <Route path="blogs" element={<Blogs />} />
        <Route path="blogs/:id" element={<BlogDetail />} />
        <Route path="contacto" element={<Contacto />} />
        <Route path="categorias" element={<Categorias />} />
        <Route path="categorias/:categoria" element={<Categorias />} />
        <Route path="ofertas" element={<Ofertas />} />
        <Route path="carrito" element={<Carrito />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="pago-correcto" element={<PagoCorrecto />} />
        <Route path="pago-error" element={<PagoError />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="admin/productos" element={(
          <RequireRole roles={['ADMIN']}>
            <AdminProducts
              key={user?.id}
              loadFigures={staff.loadFigures}
              createFigure={staff.createFigure}
              updateFigure={staff.updateFigure}
              deleteFigure={staff.deleteFigure}
            />
          </RequireRole>
        )} />
        <Route path="admin/usuarios" element={(
          <RequireRole roles={['ADMIN']}>
            <AdminUsers key={user?.id} loadUsers={staff.loadUsers} updateRole={staff.updateRole} />
          </RequireRole>
        )} />
        <Route path="shipping" element={(
          <RequireRole roles={['ADMIN', 'SHIPPER']}>
            <Shipping
              key={user?.id}
              role={user?.role}
              loadOrders={staff.loadOrders}
              setItemSent={staff.setItemSent}
              saveTracking={staff.saveTracking}
              removeOrder={user?.role === 'ADMIN' ? staff.removeOrder : undefined}
            />
          </RequireRole>
        )} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
