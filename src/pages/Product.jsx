import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../data/products.js';
import { useFigura } from '../hooks/useFiguras.js';
import { useAuth } from '../auth/useAuth.js';
import { useCart } from '../cart/useCart.js';
import EstadoCarga from '../components/EstadoCarga.jsx';
import NotFound from './NotFound.jsx';
import BotonAgregar from '../components/atoms/BotonAgregar.jsx';
import BotonQuitar from '../components/atoms/BotonQuitar.jsx';
import BotonAgregarCarrito from '../components/atoms/BotonAgregarCarrito.jsx';

// Estados en los que la API deja comprar la figura
const ESTADOS_COMPRABLES = ['AVAILABLE', 'ON_SALE', 'PRE_SALE'];

export default function Product() {
  const { id } = useParams();
  const { producto: product, cargando, error } = useFigura(id);
  const { signedIn } = useAuth();
  const { agregar } = useCart();
  const navigate = useNavigate();

  const [cantidad, setCantidad] = useState(1);
  const [mensaje, setMensaje] = useState(null); // { tipo: 'success' | 'danger', texto }

  function agregarProducto() {
    setCantidad(cantidad + 1);
  }

  function quitarProducto() {
    setCantidad(cantidad > 1 ? cantidad - 1 : 1);
  }

  async function handleAgregarAlCarrito() {
    // El carrito se guarda en la base de datos, así que hay que iniciar sesión
    if (!signedIn) {
      navigate('/login', { state: { from: `/figure/${id}` } });
      return;
    }
    try {
      await agregar(product.id, cantidad);
      setMensaje({ tipo: 'success', texto: `¡Se añadieron ${cantidad} unidad(es) al carrito!` });
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message });
    }
  }

  if (cargando || error) return <EstadoCarga cargando={cargando} error={error} />;
  if (!product) return <NotFound />;

  const comprable = ESTADOS_COMPRABLES.includes(product.state);

  return (
    <main className="product_main">
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'center',
          gap: '50px',
          width: '100%',
          maxWidth: '1100px',
          margin: '0 auto'
        }}
      >
        <div className="product_image_container" style={{ flexShrink: 0 }}>
          <img src={product.image} alt={product.name} />
        </div>

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', maxWidth: '500px'}}>
          <h1>
            {product.name}
          </h1>

          <p>
            {product.description}
          </p>

          <h3 style={{ marginBottom: '20px' }}>
            Precio: {formatPrice(product.price)}
            {product.preorder && (
              <>
                <br />
                Orden anticipada
              </>
            )}
          </h3>

          {comprable ? (
            <div style={{display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '25px'}}>
              <BotonQuitar onClick={quitarProducto} />
              <p>{cantidad}</p>
              <BotonAgregar onClick={agregarProducto} />
              <BotonAgregarCarrito onClick={handleAgregarAlCarrito} />
            </div>
          ) : (
            <p className="text-danger fw-bold">Esta figura no está disponible por ahora.</p>
          )}

          {mensaje && (
            <div className={`alert alert-${mensaje.tipo} py-2`} role="alert">
              {mensaje.texto}{' '}
              {mensaje.tipo === 'success' && <Link to="/carrito">Ver carrito</Link>}
            </div>
          )}
          {!signedIn && comprable && (
            <p className="small text-muted">Para agregar al carrito debes iniciar sesión.</p>
          )}

          <Link to="/#productos">
            ← Volver a productos
          </Link>
        </div>
      </div>
    </main>
  );
}
