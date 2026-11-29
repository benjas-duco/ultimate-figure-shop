# Ultimate Figure Shop (React)

Tienda de figuras hecha con React + Vite + React Router + Bootstrap.

## Uso

```bash
npm install
npm run dev      # servidor de desarrollo
npm run build    # build de producción en /dist
npm run preview  # previsualizar el build
```

## Inicio de sesión y vistas internas

En la carpeta `ufs-api`, crea `.env` a partir de su `.env.example` y ejecuta `docker compose up --build` con Docker Desktop activo. Vite redirige las solicitudes `/api` al gateway local en el puerto `10000`. Si el gateway usa otro puerto, copia el `.env.example` de la tienda a `.env.local`, ajusta `VITE_API_URL` y reinicia Vite.

Ingresa con el administrador inicial configurado en el `.env` de la API. Las cuentas registradas desde la tienda son clientes. En **Administrar usuarios**, el administrador puede asignar o quitar el rol Shipper. El cambio se aplica a la cuenta al renovar su sesión o al volver a iniciar sesión.

## Estructura

```
public/imagenes/        imágenes (se sirven en /imagenes/...)
src/
  main.jsx              punto de entrada (Router + Bootstrap + estilos)
  App.jsx               definición de rutas
  style.css             estilos propios (los mismos de antes)
  data/products.js      catálogo de productos (única fuente de datos)
  components/           Layout, Navbar, Footer, ProductCard, FormField
  pages/                Home, Product, Login, Register, NotFound
  hooks/useForm.js      manejo de formularios y validación
  utils/validators.js   reglas de validación
```

## Rutas

| Ruta | Página |
|------|--------|
| `/` | Inicio / productos destacados |
| `/figure/:id` | Detalle de figura |
| `/login` | Iniciar sesión |
| `/register` | Registro |
| `/catalogo` | Catalogo |
| `/carrito` | Carrito |
| `/admin/productos` | Inventario, edición y retiro de figuras (Admin) |
| `/admin/usuarios` | Asignación y retiro del rol Shipper (Admin) |
| `/shipping` | Pedidos, marcado de envíos y seguimiento (Admin y Shipper) |

Para agregar un producto basta con añadirlo a `src/data/products.js`.

## Pruebas unitarias

```bash
npm install --save-dev karma karma-jasmine jasmine-core karma-chrome-launcher  # installar jasmin y karma
npm install --save-dev karma-coverage                                          # para crear documento de cobertura de testing
npm run test                                                                   # ejecutar pruebas unitarias de jasmin y karma
```
Al ejecutar estos comandos se crea automaticamente un archivo llamado coverage/ dentro de este archivo se encuentra index.html el cual contiene el documento de cobertura de testing
