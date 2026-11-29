import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function loginDestination(from) {
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//') ||
      from.includes('\\') || /^\/(login|register)\/?(?:[?#]|$)/i.test(from)) return '/';
  return from;
}
