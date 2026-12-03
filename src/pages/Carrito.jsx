import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import BotonComprar from '../components/atoms/BotonComprar.jsx';
import { useAuth } from '../auth/useAuth.js';
import { useCart } from '../cart/useCart.js';
import { formatPrice } from '../data/products.js';
import { calcularSubtotal } from '../utils/cartUtils.js';

// Carrito de compras guardado en la base de datos (cada cambio llama a la API)
export default function Carrito() {
  const { signedIn } = useAuth();
  const { items, total, cambiarCantidad, quitar, vaciar } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  // Ejecuta una acción del carrito y muestra el mensaje de la API si falla (ej: sin stock)
  async function ejecutar(accion) {
    try {
      setError('');
      await accion();
    } catch (e) {
      setError(e.message);
    }
  }

  if (!signedIn) {
    return (
      <main className="my-5 px-3 text-center">
        <h1>Carrito de Compras</h1>
        <p className="text-muted">Inicia sesión para ver y guardar tu carrito.</p>
        <Link to="/login" state={{ from: '/carrito' }} className="btn btn-dark">
          Iniciar sesión
        </Link>
      </main>
    );
  }

  return (
    <main className="my-5 px-3" style={{ minHeight: '60vh' }}>
      <h1 className="center">Carrito de Compras</h1>

      {error && <div className="alert alert-danger my-3" role="alert">{error}</div>}

      {items.length === 0 ? (
        <div className="text-center py-5">
          <p className="fs-4 text-muted mb-3">Tu carrito está vacío.</p>
          <Link to="/catalogo" className="btn btn-outline-primary">
            ← Ir al Catálogo
          </Link>
        </div>
      ) : (
        <div className="mx-auto" style={{ maxWidth: 1000 }}>
          <Table responsive bordered align="middle" className="shadow-sm mt-3">
            <thead className="table-dark text-center">
              <tr>
                <th>Producto</th>
                <th>Precio Unitario</th>
                <th>Cantidad</th>
                <th>Subtotal</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                // En preventa la API no revisa stock; en los demás estados no se puede pasar del stock
                const limite = item.state === 'PRE_SALE' ? Infinity : item.stock;
                const llegoAlTope = item.quantity >= limite;
                // Puede pasar si otra persona compró y el stock quedó bajo lo que hay en el carrito
                const pasaDelStock = item.quantity > limite;
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img src={item.image} alt={item.name} style={{ width: 60, height: 60, objectFit: 'contain' }} />
                        <div>
                          <Link to={`/figure/${item.id}`} className="fw-bold text-decoration-none">
                            {item.name}
                          </Link>
                          {pasaDelStock && (
                            <div className="text-danger small">
                              {limite === 0
                                ? 'Agotada: quítala del carrito.'
                                : `Solo quedan ${limite} unidades: baja la cantidad.`}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-center">{formatPrice(item.price)}</td>
                    <td className="text-center">
                      <div className="d-flex justify-content-center align-items-center gap-2">
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          aria-label={`Disminuir ${item.name}`}
                          disabled={item.quantity <= 1 || limite < 1}
                          // La API no acepta cantidades sobre el stock, así que se baja directo hasta lo que hay
                          onClick={() => ejecutar(() => cambiarCantidad(item.id, Math.min(item.quantity - 1, limite)))}
                        >
                          -
                        </Button>
                        <span className="fw-bold px-2">{item.quantity}</span>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          aria-label={`Aumentar ${item.name}`}
                          disabled={llegoAlTope}
                          onClick={() => ejecutar(() => cambiarCantidad(item.id, item.quantity + 1))}
                        >
                          +
                        </Button>
                      </div>
                    </td>
                    <td className="text-center fw-bold">{formatPrice(calcularSubtotal(item.price, item.quantity))}</td>
                    <td className="text-center">
                      <Button variant="outline-danger" size="sm" onClick={() => ejecutar(() => quitar(item.id))}>
                        Quitar
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 p-3 bg-light rounded shadow-sm">
            <Button variant="danger" onClick={() => ejecutar(vaciar)}>
              Vaciar Carrito
            </Button>
            <h3 className="mb-0">
              Total: <span className="text-success">{formatPrice(total)}</span>
            </h3>
            <BotonComprar onClick={() => navigate('/checkout')} />
          </div>
        </div>
      )}
    </main>
  );
}
