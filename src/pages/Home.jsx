import ProductCard from '../components/organism/ProductCard.jsx';
import FigurasDestacadas from '../components/FigurasDestacadas.jsx';
import EstadoCarga from '../components/EstadoCarga.jsx';
import { useFiguras } from '../hooks/useFiguras.js';
import { filtrarDestacadas } from '../utils/figurasUtils.js';

export default function Home() {
  const { productos, cargando, error } = useFiguras();

  return (
    <main>
      <section id="productos">
        <h1 className="center">Productos destacados</h1>
        <br />
        <div className="home_banner">
          {/* Figuras con el tag "destacado": se agrega desde la página de administrador */}
          <FigurasDestacadas figuras={filtrarDestacadas(productos)} />
        </div>
        <br />
        <h1 className="leftext">Populares</h1>
        <EstadoCarga cargando={cargando} error={error} />
        <div className="home_productos">
          {productos.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
