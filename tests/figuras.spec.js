import {
  aProducto,
  aItemCarrito,
  esDestacada,
  filtrarDestacadas,
  IMAGEN_POR_DEFECTO,
} from "../src/utils/figurasUtils.js";

// Figura tal como la entrega la API (GET /api/figures)
const figuraApi = {
  id: 7,
  name: "Frieren",
  brand: "POPUP_PARADE",
  brandLabel: "Pop Up Parade",
  price: 30990.0,
  state: "AVAILABLE",
  tags: ["destacado", "frieren"],
  units: 12,
  imageUrl: "/imagenes/Frieren.webp",
  description: "Braids Ver.",
};

describe("Figuras que vienen de la base de datos", function () {
  it("aProducto deberia convertir la figura de la API al formato de las paginas", function () {
    const p = aProducto(figuraApi);
    expect(p.id).toBe(7);
    expect(p.category).toBe("Pop Up Parade");
    expect(p.image).toBe("/imagenes/Frieren.webp");
    expect(p.price).toBe(30990);
    expect(p.stock).toBe(12);
  });

  it("aProducto deberia marcar preventa y oferta segun el estado", function () {
    expect(aProducto({ ...figuraApi, state: "PRE_SALE" }).preorder).toBe(true);
    expect(aProducto(figuraApi).preorder).toBe(false);
    expect(aProducto({ ...figuraApi, state: "ON_SALE" }).enOferta).toBe(true);
    expect(aProducto(figuraApi).enOferta).toBe(false);
  });

  it("aProducto deberia usar una imagen por defecto si la figura no tiene imageUrl", function () {
    expect(aProducto({ ...figuraApi, imageUrl: null }).image).toBe(IMAGEN_POR_DEFECTO);
    expect(aProducto({ ...figuraApi, description: null }).description).toBe("");
  });

  it("aItemCarrito deberia convertir un item del carrito de la API", function () {
    const item = aItemCarrito({ figure: figuraApi, units: 3, subtotal: 92970 });
    expect(item.id).toBe(7);
    expect(item.quantity).toBe(3);
    expect(item.price).toBe(30990);
    expect(item.stock).toBe(12);
    expect(item.state).toBe("AVAILABLE");
  });
});

describe("Banner de figuras destacadas", function () {
  it("esDestacada deberia detectar el tag 'destacado' sin importar mayusculas", function () {
    expect(esDestacada({ tags: ["destacado"] })).toBe(true);
    expect(esDestacada({ tags: ["Destacado"] })).toBe(true);
    expect(esDestacada({ tags: ["vocaloid"] })).toBe(false);
    expect(esDestacada({ tags: [] })).toBe(false);
    expect(esDestacada({})).toBe(false);
  });

  it("filtrarDestacadas deberia dejar solo las figuras con ese tag", function () {
    const lista = [
      { id: 1, tags: ["destacado"] },
      { id: 2, tags: [] },
      { id: 3, tags: ["otro", "destacado"] },
    ];
    expect(filtrarDestacadas(lista).map((f) => f.id)).toEqual([1, 3]);
    expect(filtrarDestacadas([])).toEqual([]);
  });
});
