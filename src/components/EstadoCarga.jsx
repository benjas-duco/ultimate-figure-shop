// Muestra "Cargando..." o el error mientras llegan los datos de la API. Si no hay nada que mostrar, no dibuja nada.
export default function EstadoCarga({ cargando, error }) {
  if (cargando) return <p className="center my-4">Cargando…</p>;
  if (error) return <div className="alert alert-danger mx-3 my-4" role="alert">{error}</div>;
  return null;
}