import { useEffect, useState } from 'react';
import { request } from '../api.js';
import { aProducto } from '../utils/figurasUtils.js';

// Carga TODAS las figuras desde la base de datos (GET /api/figures)
export function useFiguras() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    request('/figures')
      .then((lista) => activo && setProductos(lista.map(aProducto)))
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, []);

  return { productos, cargando, error };
}

// Carga UNA figura (GET /api/figures/{id}). Si no existe, `producto` queda en null.
export function useFigura(id) {
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    request(`/figures/${encodeURIComponent(id)}`)
      .then((figura) => activo && setProducto(aProducto(figura)))
      .catch((e) => {
        if (!activo) return;
        setProducto(null);
        if (e.status !== 404) setError(e.message);
      })
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [id]);

  return { producto, cargando, error };
}
