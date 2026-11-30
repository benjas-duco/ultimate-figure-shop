// Datos de prueba propios (las figuras reales ahora están en la base de datos)
const products = [
  { id: 1, name: "Hatsune Miku", category: "POP UP PARADE", price: 56990 },
  { id: 2, name: "Frieren", category: "POP UP PARADE", price: 30990 },
  { id: 4, name: "Marin Kitagawa Nendoroid", category: "Nendoroid", price: 43990 },
];
import { filtrarProductos } from "../src/utils/catalogoUtils.js";

describe("Pruebas unitarias para el filtro real del catalogo", function () {
  it("Deberia retornar todos los productos si la categoria es 'Todos'", function () {
    const resultado = filtrarProductos(products, "Todos");
    expect(resultado.length).toBe(products.length);
  });

  it("Deberia filtrar correctamente solo los productos 'Nendoroid'", function () {
    const resultado = filtrarProductos(products, "Nendoroid");
    const esperado = products.filter((p) => p.category === "Nendoroid").length;
    expect(resultado.length).toBe(esperado);
  });

  it("Deberia filtrar correctamente solo los productos 'POP UP PARADE'", function () {
    const resultado = filtrarProductos(products, "POP UP PARADE");
    const esperado = products.filter((p) => p.category === "POP UP PARADE").length;
    expect(resultado.length).toBe(esperado);
  });

  it("Deberia retornar una lista vacia si se busca una categoria que no existe", function () {
    const resultado = filtrarProductos(products, "No existe");
    expect(resultado).toEqual([]);
    expect(resultado.length).toBe(0);
  });
});