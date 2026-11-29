const errors = {
  400: 'Revisa los datos ingresados.',
  401: 'Las credenciales son incorrectas o la sesión venció.',
  403: 'Tu cuenta no tiene permiso para esta acción.',
  404: 'El registro solicitado no existe.',
  409: 'El estado actual del registro impide esta acción.',
  503: 'El servicio no está disponible. Intenta nuevamente.',
};
const gatewayError = 'La API local no respondió. Comprueba que el gateway esté en ejecución.';

export async function request(path, { method = 'GET', body, token, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const timeout = AbortSignal.timeout(15_000);
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(gatewayError);
  }

  if (response.status === 204) return undefined;
  const data = await response.json().catch(() => undefined);
  if (!response.ok) {
    const message = !data && [500, 502, 503, 504].includes(response.status) ? gatewayError : errors[response.status];
    throw Object.assign(
      new Error(data?.message || message || 'La API no pudo completar la operación.'),
      { status: response.status },
    );
  }
  if (data === undefined) throw new Error('La API devolvió una respuesta inesperada.');
  return data;
}

export function staffApi(send) {
  const figurePath = (id) => `/figures/${encodeURIComponent(id)}`;
  const orderPath = (id) => `/admin/purchases/${encodeURIComponent(id)}`;
  return {
    async loadFigures(signal) {
      const [current, deleted] = await Promise.all([
        send('/figures', { signal }),
        send('/figures?state=DELETED', { signal }),
      ]);
      return [...new Map([...current, ...deleted].map((figure) => [figure.id, figure])).values()]
        .sort((first, second) => first.id - second.id);
    },
    createFigure: (figure) => send('/figures', { method: 'POST', body: figure }),
    updateFigure: (id, figure) => send(figurePath(id), { method: 'PUT', body: figure }),
    deleteFigure: (id) => send(figurePath(id), { method: 'DELETE' }),
    loadUsers: (signal) => send('/admin/users', { signal }),
    updateRole: (id, role) => send(`/admin/users/${encodeURIComponent(id)}/role`, {
      method: 'PUT', body: { role },
    }),
    loadOrders: (signal) => send('/admin/purchases', { signal }),
    setItemSent: (purchaseId, figureId) => send(
      `${orderPath(purchaseId)}/items/${encodeURIComponent(figureId)}/sent`, { method: 'PATCH' },
    ),
    saveTracking: (id, trackingCode) => send(`${orderPath(id)}/tracking`, { method: 'PATCH', body: { trackingCode } }),
    removeOrder: (id) => send(orderPath(id), { method: 'DELETE' }),
  };
}
