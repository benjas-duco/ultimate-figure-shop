import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { AuthContext } from './useAuth.js';
import {
  authenticate, authenticatedRequest, getSession, refreshDelay, refreshSession, signOut, subscribe,
} from './session.js';

export default function AuthProvider({ children }) {
  const session = useSyncExternalStore(subscribe, getSession);
  const userId = session?.user.id;
  const accessToken = session?.accessToken;
  const [verification, setVerification] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const authorized = useCallback((path, options) => authenticatedRequest(userId, path, options), [userId]);

  useEffect(() => {
    try {
      for (const key of ['login_data', 'register_data', 'admin_user_draft']) localStorage.removeItem(key);
    } catch {
      // El navegador puede bloquear el uso de almacenamiento local.
    }
  }, []);

  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(() => {
      refreshSession(session.user.id).catch(() => {
        // La próxima solicitud vuelve a verificar la sesión si el gateway está disponible.
      });
    }, refreshDelay(session));
    return () => clearTimeout(timer);
  }, [session]);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();

    async function verify() {
      try {
        let user = await authorized('/me', { signal: controller.signal });
        const active = getSession();
        if (active?.user.id === userId && active.user.role !== user.role) {
          user = (await refreshSession(userId, active.accessToken)).user;
        }
        if (!controller.signal.aborted) setVerification({ accessToken, attempt, user });
      } catch (error) {
        if (!controller.signal.aborted) setVerification({ accessToken, attempt, error });
      }
    }
    verify();
    return () => controller.abort();
  }, [userId, accessToken, authorized, attempt]);

  const matches = verification?.attempt === attempt && (
    verification.accessToken === accessToken ||
    (verification.user?.id === userId && verification.user?.role === session?.user.role)
  );
  const confirmed = matches ? verification : null;

  return (
    <AuthContext.Provider value={{
      signedIn: Boolean(session),
      user: session ? confirmed?.user : null,
      checking: Boolean(session && !confirmed),
      profileError: session ? confirmed?.error : null,
      authorized,
      retryProfile: () => setAttempt((value) => value + 1),
      login: (credentials) => authenticate('login', credentials),
      register: (details) => authenticate('register', details),
      logout: () => signOut(userId),
    }}>
      {children}
    </AuthContext.Provider>
  );
}
