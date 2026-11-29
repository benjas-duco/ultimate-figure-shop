import { useEffect, useRef, useState } from 'react';

const filters = [
  { key: 'all', label: 'Todos', empty: 'Todavía no hay pedidos.' },
  { key: 'pending', label: 'Pendientes', empty: 'No hay pedidos pendientes.' },
  { key: 'completed', label: 'Completados', empty: 'No hay pedidos completados.' },
];

const price = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 2,
});
const dateTime = new Intl.DateTimeFormat('es-CL', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Santiago',
});

function ShippingInformation({ shipping, busy, onTracking, orderId }) {
  if (!shipping) return <p className="text-body-secondary mb-4">Datos de envío pendientes.</p>;

  function submitTracking(event) {
    event.preventDefault();
    onTracking(new FormData(event.currentTarget).get('trackingCode').trim());
  }

  return (
    <div className="row g-3 mb-4">
      <div className="col-md-6">
        <h3 className="h6">Datos de envío</h3>
        <address className="mb-0">
          <strong>{shipping.recipientName}</strong><br />
          {shipping.street} {shipping.streetNumber}
          {shipping.apartment && <> · {shipping.apartment}</>}<br />
          {shipping.comuna}, {shipping.region}<br />
          {shipping.phone}
          {shipping.reference && <><br />Referencia: {shipping.reference}</>}
        </address>
      </div>
      <div className="col-md-6">
        <form key={shipping.trackingCode ?? ''} onSubmit={submitTracking}>
          <label htmlFor={`tracking-${orderId}`} className="form-label fw-semibold">
            Código de seguimiento
          </label>
          <div className="input-group">
            <input
              id={`tracking-${orderId}`}
              name="trackingCode"
              type="text"
              className="form-control"
              defaultValue={shipping.trackingCode ?? ''}
              maxLength={100}
              disabled={busy}
              required
            />
            <button type="submit" className="btn btn-outline-dark" disabled={busy}>
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function OrderItems({ order, busy, onSent }) {
  return (
    <div className="table-responsive">
      <table className="table align-middle mb-0">
        <caption className="visually-hidden">Figuras del pedido {order.id}</caption>
        <thead>
          <tr>
            <th scope="col">Figura</th>
            <th scope="col" className="text-end">Unidades</th>
            <th scope="col" className="text-end">Precio unitario</th>
            <th scope="col" className="text-end">Subtotal</th>
            <th scope="col">Envío</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map(({ figure, units, unitPrice, subtotal, sent }) => (
            <tr key={figure.id}>
              <th scope="row" className="fw-medium">{figure.name}</th>
              <td className="text-end">{units}</td>
              <td className="text-end text-nowrap">{price.format(unitPrice)}</td>
              <td className="text-end text-nowrap">{price.format(subtotal)}</td>
              <td>
                {sent ? (
                  <span className="badge text-bg-success">Enviado</span>
                ) : figure.state === 'PRE_SALE' ? (
                  <span className="badge text-bg-secondary">En preventa</span>
                ) : (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark text-nowrap"
                    aria-label={`Marcar ${figure.name} como enviado en pedido ${order.id}`}
                    disabled={busy}
                    onClick={() => onSent(figure.id)}
                  >
                    Marcar como enviado
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Shipping({ role, loadOrders, setItemSent, saveTracking, removeOrder }) {
  const permitted = role === 'ADMIN' || role === 'SHIPPER';
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState(filters[0]);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const inFlight = useRef(false);

  useEffect(() => {
    if (!permitted) return;
    const controller = new AbortController();

    async function readOrders() {
      setLoading(true);
      setLoadError('');
      setOrders([]);
      try {
        const result = await loadOrders(controller.signal);
        if (!Array.isArray(result)) throw new Error('La API devolvió un listado de pedidos inválido.');
        if (!controller.signal.aborted) setOrders(result);
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message || 'No se pudieron cargar los pedidos.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    readOrders();
    return () => controller.abort();
  }, [loadOrders, permitted, reload]);

  function refresh() {
    setFeedback(null);
    setReload((count) => count + 1);
  }

  async function run(action, success) {
    if (loading || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      await action();
      setFeedback({ success });
    } catch (error) {
      setFeedback({ error: error.message || 'No se pudo actualizar el pedido.' });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function replaceOrder(request) {
    const updated = await request();
    if (!updated?.id) throw new Error('Actualiza los pedidos para consultar el resultado.');
    setOrders((current) => current.map((order) => order.id === updated.id ? updated : order));
  }

  function updateTracking(orderId, trackingCode) {
    if (!trackingCode) {
      setFeedback({ error: 'Ingresa un código de seguimiento.' });
      return;
    }
    run(
      () => replaceOrder(() => saveTracking(orderId, trackingCode)),
      'Código de seguimiento guardado.',
    );
  }

  function cancelOrder(orderId) {
    if (!window.confirm(`¿Quitar el pedido #${orderId} de la cola? El stock se ajusta por separado.`)) return;
    run(async () => {
      await removeOrder(orderId);
      setOrders((current) => current.filter((order) => order.id !== orderId));
    }, 'Pedido quitado de la cola.');
  }

  if (!permitted) {
    return <main className="container py-4"><p role="alert">Acceso reservado a Admin y Shipper.</p></main>;
  }

  const visible = orders.filter((order) => filter.key === 'all' || order.completed === (filter.key === 'completed'));

  return (
    <main className="container py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h1 className="h2 mb-0">Pedidos y envíos</h1>
        <div className="d-flex flex-wrap gap-2">
          <div className="btn-group" role="group" aria-label="Filtrar pedidos por estado">
            {filters.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`btn btn-sm ${filter.key === option.key ? 'btn-dark' : 'btn-outline-dark'}`}
                aria-pressed={filter.key === option.key}
                onClick={() => setFilter(option)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-sm btn-outline-dark" disabled={busy || loading} onClick={refresh}>
            Actualizar pedidos
          </button>
        </div>
      </div>

      {loading && <p role="status">Cargando pedidos…</p>}
      {loadError && <p className="alert alert-danger" role="alert">{loadError}</p>}
      {feedback?.error && <p className="alert alert-danger" role="alert">{feedback.error}</p>}
      {feedback?.success && <p className="alert alert-success" role="status">{feedback.success}</p>}
      {!loading && !loadError && visible.length === 0 && <p className="text-body-secondary">{filter.empty}</p>}

      {visible.map((order) => (
        <section key={order.id} className="card mb-3" aria-labelledby={`order-${order.id}`}>
          <header className="card-header d-flex flex-wrap align-items-center justify-content-between gap-3 py-3">
            <div>
              <h2 className="h5 mb-1" id={`order-${order.id}`}>Pedido #{order.id}</h2>
              <p className="small text-body-secondary mb-0">
                {order.userNickname} · <time dateTime={order.date}>{dateTime.format(new Date(order.date))}</time>
              </p>
            </div>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="fw-semibold">{price.format(order.total)}</span>
              <span className={`badge ${order.completed ? 'text-bg-success' : 'text-bg-warning'}`}>
                {order.completed ? 'Completado' : 'Pendiente'}
              </span>
              {role === 'ADMIN' && order.items.every((item) => !item.sent) && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  disabled={busy || loading}
                  aria-label={`Quitar pedido ${order.id} de la cola`}
                  onClick={() => cancelOrder(order.id)}
                >
                  Quitar de la cola
                </button>
              )}
            </div>
          </header>
          <div className="card-body">
            <ShippingInformation
              shipping={order.shipping}
              busy={busy || loading}
              orderId={order.id}
              onTracking={(code) => updateTracking(order.id, code)}
            />
            <OrderItems
              order={order}
              busy={busy || loading}
              onSent={(figureId) => run(
                () => replaceOrder(() => setItemSent(order.id, figureId)),
                'Figura marcada como enviada.',
              )}
            />
          </div>
        </section>
      ))}
    </main>
  );
}
