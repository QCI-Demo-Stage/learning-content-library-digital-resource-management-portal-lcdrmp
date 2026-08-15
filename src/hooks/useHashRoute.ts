import { useEffect, useState } from 'react';

export interface HashRoute {
  path: string;
  deviceId: string | null;
}

function parseHash(hash: string): HashRoute {
  const normalized = (hash || '#dashboard').replace(/^#/, '') || 'dashboard';
  const [segment = 'dashboard', maybeId] = normalized.split('/');

  if (segment === 'devices' && maybeId) {
    return { path: '#devices', deviceId: maybeId };
  }

  const known = new Set([
    'dashboard',
    'devices',
    'settings',
    'ota',
    'docs',
    'support',
  ]);
  const path = known.has(segment) ? `#${segment}` : '#dashboard';
  return { path, deviceId: null };
}

export function useHashRoute(): HashRoute {
  const [route, setRoute] = useState<HashRoute>(() =>
    parseHash(window.location.hash),
  );

  useEffect(() => {
    const handleHashChange = (): void => {
      setRoute(parseHash(window.location.hash));
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return route;
}
