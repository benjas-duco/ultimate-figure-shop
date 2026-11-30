import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth.js';
import { useCart } from '../../cart/useCart.js';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const { signedIn, user, logout } = useAuth();
  const { cantidad } = useCart();
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  async function handleLogout() {
    setSigningOut(true);
    setSignOutError('');
    try {
      await logout();
    } catch {
      setSignOutError('Sesión cerrada en el navegador. El gateway no confirmó el cierre.');
    } finally {
      setSigningOut(false);
      close();
      navigate('/', { replace: true });
    }
  }

  return (
    <header>
      <nav className="navbar navbar-expand-lg bg-dark" data-bs-theme="dark">
        <div className="container-fluid">
          <Link to="/" onClick={close}>
            <img src="/imagenes/logo.png" width="70" alt="Ultimate Figure Shop" />
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-controls="menuPrincipal"
            aria-expanded={open}
            aria-label="Mostrar navegación"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={`collapse navbar-collapse${open ? ' show' : ''}`} id="menuPrincipal">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <NavLink className={linkClass} to="/" end onClick={close}>
                  Inicio
                </NavLink>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/catalogo" onClick={close}>
                  Catálogo
                </Link>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/ofertas" onClick={close}>
                  Ofertas
                </NavLink>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/carrito" onClick={close}>
                  Carrito{cantidad > 0 && <span className="badge text-bg-success ms-1">{cantidad}</span>}
                </Link>
              </li>
              {signedIn ? (
                <>
                  {user?.role === 'ADMIN' && (
                    <>
                      <li className="nav-item">
                        <NavLink className={linkClass} to="/admin/productos" onClick={close}>Administrar productos</NavLink>
                      </li>
                      <li className="nav-item">
                        <NavLink className={linkClass} to="/admin/usuarios" onClick={close}>Administrar usuarios</NavLink>
                      </li>
                    </>
                  )}
                  {['ADMIN', 'SHIPPER'].includes(user?.role) && (
                    <li className="nav-item">
                      <NavLink className={linkClass} to="/shipping" onClick={close}>Shipping</NavLink>
                    </li>
                  )}
                  <li className="nav-item">
                    <button type="button" className="nav-link" disabled={signingOut} onClick={handleLogout}>
                      {signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <NavLink className={linkClass} to="/register" onClick={close}>Registrarse</NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={linkClass} to="/login" onClick={close}>Iniciar sesión</NavLink>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
      {signOutError && <p role="alert" className="alert alert-warning mb-0">{signOutError}</p>}
    </header>
  );
}
