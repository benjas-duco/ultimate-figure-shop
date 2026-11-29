import { request } from '../api.js';

const storageKey = 'ufs.auth.session';
const refreshMargin = 30_000;
let storageAvailable = true;
const listeners = new Set();

function readStorage() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return stored?.accessToken && stored?.refreshToken && stored.user?.id && Number.isFinite(stored.expiresAt)
      ? stored : null;
  } catch (error) {
    if (!(error instanceof SyntaxError)) storageAvailable = false;
    return null;
  }
}

let current = readStorage();
let pendingRefresh;

function publish(session, persist = true) {
  current = session;
  if (persist && storageAvailable) {
    try {
      if (session) localStorage.setItem(storageKey, JSON.stringify(session));
      else localStorage.removeItem(storageKey);
    } catch {
      storageAvailable = false;
    }
  }
  for (const listener of listeners) listener();
}

function syncStorage(event) {
  if (event.key === storageKey || event.key === null) publish(readStorage(), false);
}

export function subscribe(listener) {
  if (listeners.size === 0) window.addEventListener('storage', syncStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', syncStorage);
  };
}

export const getSession = () => current;

function inSessionLock(action) {
  return navigator.locks ? navigator.locks.request(storageKey, action) : Promise.resolve().then(action);
}

function latestSession() {
  const stored = storageAvailable ? readStorage() : current;
  if (storageAvailable && stored?.refreshToken !== current?.refreshToken) publish(stored, false);
  return current;
}

function requireSession(session, userId) {
  if (!session || session.user.id !== userId) {
    throw Object.assign(new Error('Inicia sesión nuevamente para continuar.'), { status: 401 });
  }
  return session;
}

function sessionFromResponse(data) {
  if (!data?.accessToken || !data.refreshToken || !data.user?.id || !(data.expiresIn > 0)) {
    throw new Error('La API devolvió una sesión incompleta.');
  }
  return {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    user: data.user,
    expiresAt: Date.now() + Number(data.expiresIn) * 1000,
  };
}

export async function authenticate(action, body) {
  const session = sessionFromResponse(await request(`/auth/${action}`, { method: 'POST', body }));
  await inSessionLock(() => publish(session));
  return session.user;
}

export async function refreshSession(userId, rejectedToken) {
  const active = requireSession(latestSession(), userId);
  if (active.expiresAt > Date.now() + refreshMargin && active.accessToken !== rejectedToken) return active;

  if (!pendingRefresh) {
    pendingRefresh = inSessionLock(async () => {
      const previous = requireSession(latestSession(), userId);
      if (previous.expiresAt > Date.now() + refreshMargin && previous.accessToken !== rejectedToken) return previous;

      try {
        const next = sessionFromResponse(await request('/auth/refresh', {
          method: 'POST',
          body: { refreshToken: previous.refreshToken },
        }));
        requireSession(next, userId);
        publish(next);
        return next;
      } catch (error) {
        if ([400, 401].includes(error.status)) {
          const latest = latestSession();
          if (latest?.refreshToken === previous.refreshToken) publish(null);
          else if (latest?.user.id === userId) return latest;
        }
        throw error;
      }
    }).finally(() => { pendingRefresh = undefined; });
  }

  return requireSession(await pendingRefresh, userId);
}

export async function authenticatedRequest(userId, path, options = {}) {
  const session = await refreshSession(userId);
  try {
    return await request(path, { ...options, token: session.accessToken });
  } catch (error) {
    if (error.status !== 401 || options.signal?.aborted) throw error;
    const renewed = await refreshSession(userId, session.accessToken);
    return request(path, { ...options, token: renewed.accessToken });
  }
}

export async function signOut(userId) {
  await inSessionLock(async () => {
    const session = latestSession();
    if (session?.user.id !== userId) return;
    publish(null);
    await request('/auth/logout', { method: 'POST', body: { refreshToken: session.refreshToken } });
  });
}

export function refreshDelay(session) {
  return Math.max(0, session.expiresAt - Date.now() - refreshMargin);
}
