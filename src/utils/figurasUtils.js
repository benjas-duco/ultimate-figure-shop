// Funciones simples (sin React ni red) para trabajar con las figuras que vienen de la API.

export const TAG_DESTACADO = 'destacado';
export const IMAGEN_POR_DEFECTO = '/imagenes/logo.png';

// Figura de la API -> el formato que ya usan las páginas (name, category, image, price...)
export function aProducto(figura) {
  return {
    id: figura.id,
    name: figura.name,
    category: figura.brandLabel,
    description: figura.description || '',
    price: Number(figura.price),
    image: figura.imageUrl || IMAGEN_POR_DEFECTO,
    preorder: figura.state === 'PRE_SALE',
    enOferta: figura.state === 'ON_SALE',
    state: figura.state,
    stock: figura.units,
    tags: figura.tags || [],
  };
}

// Ítem del carrito de la API { figure, units, subtotal } -> formato simple del carrito
export function aItemCarrito(item) {
  return {
    id: item.figure.id,
    name: item.figure.name,
    price: Number(item.figure.price),
    image: item.figure.imageUrl || IMAGEN_POR_DEFECTO,
    quantity: item.units,
    stock: item.figure.units,
    state: item.figure.state,
  };
}

// true si la figura tiene el tag "destacado" (no importa mayúsculas)
export const esDestacada = (figura) =>
  (figura.tags || []).some((tag) => String(tag).toLowerCase() === TAG_DESTACADO);

export const filtrarDestacadas = (figuras = []) => figuras.filter(esDestacada);
