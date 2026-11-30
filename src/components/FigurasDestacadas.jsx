import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../data/products.js';

// Banner del inicio: figuras con el tag "destacado". Tiene scroll horizontal y cada figura es un enlace a su página.
export default function FigurasDestacadas({ figuras }) {
  const pista = useRef(null);

  const mover = (direccion) => pista.current.scrollBy({ left: direccion * 320, behavior: 'smooth' });

  if (figuras.length === 0) {
    return <p className="center text-muted mb-0">Pronto tendremos figuras destacadas.</p>;
  }

  return (
    <div className="featured_wrapper">
      <button type="button" className="featured_arrow" onClick={() => mover(-1)} aria-label="Ver anteriores">
        ‹
      </button>

      <div className="featured_track" ref={pista}>
        {figuras.map((figura) => (
          <Link key={figura.id} to={`/figure/${figura.id}`} className="featured_item">
            <img src={figura.image} alt={figura.name} />
            <span className="featured_name">{figura.name}</span>
            <span className="featured_price">{formatPrice(figura.price)}</span>
          </Link>
        ))}
      </div>

      <button type="button" className="featured_arrow" onClick={() => mover(1)} aria-label="Ver siguientes">
        ›
      </button>
    </div>
  );
}
