import { useCallback, useEffect, useState } from 'react';
import { CartContext } from './useCart.js';
import { useAuth } from '../auth/useAuth.js';
import { aItemCarrito } from '../utils/figurasUtils.js';

// El carrito vive en la base de datos (rutas /api/cart) y solo existe para usuarios con sesión iniciada.
// Cada acción llama a la API y después vuelve a pedir el carrito para mostrar lo que quedó guardado.
export default function CartProvider({ children }) {
  const { user, authorized } = useAuth();
  const userId = user?.id;
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const cargar = useCallback(async () => {
    if (!userId) {
      setItems([]);
      setTotal(0);
      return;
    }
    try {
      const carrito = await authorized('/cart');
      setItems(carrito.items.map(aItemCarrito));
      setTotal(Number(carrito.total));
    } catch {
      setItems([]);
      setTotal(0);
    }
  }, [userId, authorized]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Estas funciones lanzan un Error con el mensaje de la API (ej: "Solo quedan 2 unidades de ...")
  const agregar = async (figureId, units) => {
    await authorized('/cart/items', { method: 'POST', body: { figureId, units } });
    await cargar();
  };

  const cambiarCantidad = async (figureId, units) => {
    await authorized(`/cart/items/${figureId}`, { method: 'PUT', body: { units } });
    await cargar();
  };

  const quitar = async (figureId) => {
    await authorized(`/cart/items/${figureId}`, { method: 'DELETE' });
    await cargar();
  };

  const vaciar = async () => {
    await authorized('/cart', { method: 'DELETE' });
    await cargar();
  };

  const cantidad = items.reduce((suma, item) => suma + item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, total, cantidad, agregar, cambiarCantidad, quitar, vaciar, recargar: cargar }}>
      {children}
    </CartContext.Provider>
  );
}
